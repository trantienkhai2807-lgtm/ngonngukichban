const assert = require('node:assert/strict');
const { test, before, after } = require('node:test');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sportstore-qr-'));
const settings = { bank: 'TEST', accountNo: '0000123456', token: 'fixture-token' };
const accountId = crypto.randomUUID();
Object.assign(process.env, {
    NODE_ENV: 'test', SPORTSTORE_DATA_FILE: path.join(root, 'test.json'),
    SEPAY_API_TOKEN: settings.token, SEPAY_BANK_ACCOUNT_ID: '', STAFF_API_KEY: 'fixture-staff-key', VIETQR_BANK_ID: settings.bank,
    VIETQR_ACCOUNT_NO: settings.accountNo, VIETQR_ACCOUNT_NAME: 'TEST STORE', SMTP_HOST: ''
});
const { app } = require('../server');
const store = require('../backend/store');
const { createReconciler, WAITING, REVIEW, PAID } = require('../backend/sepay');
let server;
let base;
before(async () => {
    await new Promise(resolve => { server = app.listen(0, '127.0.0.1', resolve); });
    base = 'http://127.0.0.1:' + server.address().port;
});
after(async () => {
    await new Promise(resolve => server.close(resolve));
    fs.rmSync(root, { recursive: true, force: true });
});

const post = (url, payload, cookie = '') => fetch(base + url, {
    method: 'POST', headers: { 'content-type': 'application/json', cookie, origin: base },
    body: JSON.stringify(payload)
});
async function checkout(method = 'BANK', session = '') {
    const response = await post('/api/orders', {
        customer: { name: 'Khách thử', phone: '0900000000', address: 'Địa chỉ kiểm thử' },
        items: [{ productId: 1, quantity: 1 }], paymentMethod: method, idempotencyKey: crypto.randomUUID()
    }, session);
    assert.equal(response.status, 201);
    const { order } = await response.json();
    const cookie = session || response.headers.get('set-cookie')?.split(';')[0] || '';
    const url = '/api/orders/' + order.id;
    const read = (suffix = '/payment-status', auth = cookie) => fetch(base + url + suffix, { headers: { cookie: auth } });
    return { order, url, cookie, read, status: async () => (await (await read()).json()).payment.status };
}
function credit(order, overrides = {}) {
    return {
        id: crypto.randomUUID(), transfer_type: 'in', amount_in: order.total, amount_out: 0,
        bank_account_id: accountId, account_number: settings.accountNo,
        transaction_content: 'CK ' + order.payment.transferMemo, transaction_date: new Date().toISOString(),
        ...overrides
    };
}
function scanner(transactions, ids = [accountId], bankFields = { bank_code: settings.bank }) {
    return createReconciler(settings, async (url, options) => {
        assert.equal(url.origin, 'https://userapi.sepay.vn');
        assert.equal(options.method, 'GET');
        assert.equal(options.headers.Authorization, 'Bearer ' + settings.token);
        assert.equal(options.redirect, 'error');
        if (url.pathname === '/v2/bank-accounts') {
            return Response.json({ status: 'success', data: ids.map(id => ({ id, account_number: settings.accountNo, active: 1, ...bankFields })) });
        }
        assert.equal(url.pathname, '/v2/transactions');
        assert.equal(url.searchParams.get('bank_account_id'), accountId);
        assert.equal(url.searchParams.get('transfer_type'), 'in');
        return Response.json({ status: 'success', data: transactions });
    });
}

test('only a matching credit can automatically settle the order and expose recommendations', async () => {
    const first = await checkout();
    const second = await checkout();
    const order = first.order;
    const qr = new URL(order.payment.qrUrl);
    assert.equal(qr.searchParams.get('addInfo'), order.id.replaceAll('-', ''));
    assert.equal(qr.searchParams.get('amount'), String(order.total));
    assert.equal(order.payment.automatic, true);
    assert.equal((await first.read('/payment-status', second.cookie)).status, 404);
    assert.equal((await first.read('/payment', '')).status, 404);
    assert.equal((await post(first.url + '/payment-notification', { status: PAID }, first.cookie)).status, 200);
    assert.equal((await post('/api/staff/orders/' + order.id + '/payment/confirm', { reconciled: true }, first.cookie)).status, 401);
    const manualAttempt = await fetch(base + '/api/staff/orders/' + order.id + '/payment/confirm', {
        method: 'POST', headers: { 'content-type': 'application/json', 'x-staff-key': 'fixture-staff-key', origin: base },
        body: JSON.stringify({ reconciled: true })
    });
    assert.equal(manualAttempt.status, 409);
    assert.equal(await first.status(), WAITING);
    const bad = [
        { transfer_type: 'out' }, { amount_out: 1 }, { amount_in: order.total - 1 }, { amount_in: order.total + 1 },
        { bank_account_id: crypto.randomUUID() }, { account_number: '00000000' }, { id: '' },
        { transaction_content: 'unrelated' }, { transaction_content: order.id + ' ' + second.order.id },
        { transaction_date: '2020-01-01 10:00:00' }, { transaction_date: 'bad-date' }
    ];
    await scanner(bad.map(fields => credit(order, fields)))();
    assert.equal(await first.status(), WAITING);
    const valid = credit(order);
    await assert.rejects(scanner([valid], [accountId, crypto.randomUUID()]), { code: 'ACCOUNT_MISMATCH' });
    await assert.rejects(scanner([valid], [accountId], { bank_bin: '970000' }), { code: 'ACCOUNT_MISMATCH' });
    await assert.rejects(scanner([valid], [accountId], { bank_code: settings.bank, va_only: true }), { code: 'ACCOUNT_MISMATCH' });
    await assert.rejects(createReconciler(settings, async () => new Response(null, { status: 401 })), { status: 401 });
    assert.equal(await first.status(), WAITING);
    const before = store.readStore().products[0].stock;
    const scan = scanner([valid, valid, credit(second.order, { id: valid.id })]);
    await scan();
    await scan();
    assert.equal(await first.status(), PAID);
    assert.equal(await second.status(), WAITING);
    const result = await (await first.read('/payment')).json();
    assert.ok(result.relatedProducts.length > 0 && result.relatedProducts.length <= 4);
    assert.ok(result.relatedProducts.every(product => product.id !== 1 && product.stock > 0));
    assert.equal(JSON.stringify(result).includes(valid.id), false);
    assert.equal(store.readStore().products[0].stock, before);
    assert.equal(store.readStore().orders.filter(item => item.payment.sepayTransactionId === valid.id).length, 1);
});

test('automatic status is scoped to the logged-in owner and accepts the original QR memo', async () => {
    const token = crypto.randomBytes(32).toString('hex');
    store.updateStore(state => {
        state.customers.push({ id: 'QRTEST', role: 'customer', active: true, email: 'qr@sample.test' });
        state.sessions.push({ userId: 'QRTEST', tokenHash: crypto.createHash('sha256').update(token).digest('hex'),
            expiresAt: new Date(Date.now() + 60000).toISOString() });
    });
    const { order, read, status } = await checkout('BANK', 'sportstore.sid=' + token);
    assert.equal((await read('/payment-status', '')).status, 404);
    await scanner([credit(order, { transaction_content: 'SportStore ' + order.id.toLowerCase() })])();
    assert.equal(await status(), PAID);
    const history = await (await read('/payment')).json();
    assert.equal(history.payment.status, PAID);
});

test('cancelled orders and COD do not settle, manual reports still require verification', async () => {
    const cancelled = await checkout();
    const cod = await checkout('COD');
    store.updateStore(state => { state.orders.find(item => item.id === cancelled.order.id).status = 'Đã hủy'; });
    await scanner([credit(cancelled.order), credit(cod.order, { transaction_content: cod.order.id })])();
    assert.equal(await cancelled.status(), WAITING);
    assert.equal((await cod.read()).status, 404);
    assert.equal((await cancelled.read('/confirmation')).status, 404);
    assert.equal(store.readStore().orders.find(item => item.id === cod.order.id).payment.status, 'Thanh toán khi nhận hàng');
    process.env.SEPAY_API_TOKEN = '';
    const manual = await checkout();
    assert.equal(manual.order.payment.automatic, false);
    await post(manual.url + '/payment-notification', {}, manual.cookie);
    assert.equal(await manual.status(), REVIEW);
    process.env.SEPAY_API_TOKEN = settings.token;
    await scanner([credit(manual.order)])();
    assert.equal(await manual.status(), PAID);
});

test('guest COD confirmation is private, read-only and recommends other available products', async () => {
    const cod = await checkout('COD');
    const before = store.readStore();
    assert.equal((await cod.read('/confirmation', '')).status, 404);
    const response = await cod.read('/confirmation');
    assert.equal(response.status, 200);
    const receipt = await response.json();
    assert.deepEqual(receipt.order, {
        id: cod.order.id, total: cod.order.total, status: cod.order.status, canViewDetails: false
    });
    assert.ok(receipt.relatedProducts.length > 0 && receipt.relatedProducts.length <= 4);
    assert.ok(receipt.relatedProducts.every(item => String(item.id) !== '1' && item.stock > 0 && item.active !== false));
    assert.deepEqual(await (await cod.read('/confirmation')).json(), receipt);
    assert.deepEqual(store.readStore().orders, before.orders);
    assert.equal(store.readStore().products[0].stock, before.products[0].stock);
    store.updateStore(state => { state.orders.find(item => item.id === cod.order.id).status = 'Đã hủy'; });
    const cancelled = await (await cod.read('/confirmation')).json();
    assert.equal(cancelled.order.status, 'Đã hủy');
    assert.deepEqual(cancelled.relatedProducts, []);
});
