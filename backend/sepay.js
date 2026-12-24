const { setTimeout: wait } = require('node:timers/promises');
const store = require('./store');

const WAITING = 'Chờ chuyển khoản';
const REVIEW = 'Chờ đối soát';
const PAID = 'Đã thanh toán';
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const ORDER_ID = /^ORD-(\d{13})-([0-9A-F]{6})$/;
const POLL_MS = 5000;

function config() {
    const token = process.env.SEPAY_API_TOKEN?.trim();
    const bank = process.env.VIETQR_BANK_ID?.trim();
    const accountNo = process.env.VIETQR_ACCOUNT_NO?.trim();
    const selectedId = process.env.SEPAY_BANK_ACCOUNT_ID?.trim();
    return token && bank && accountNo ? { token, bank, accountNo, selectedId } : null;
}

function transferMemo(order) {
    // A previously issued QR may still carry the original, longer memo.
    if (order.payment?.qrUrl) {
        try {
            const memo = new URL(order.payment.qrUrl).searchParams.get('addInfo');
            if (memo) return memo;
        } catch { /* use the generated reference */ }
    }
    return String(order.id).replaceAll('-', '');
}

function receiptFromTransaction(tx, account, now) {
    if (!tx || !UUID.test(tx.id) || tx.bank_account_id !== account.id || tx.account_number !== account.accountNo
        || tx.transfer_type !== 'in' || tx.amount_out !== 0 || !Number.isSafeInteger(tx.amount_in) || tx.amount_in <= 0
        || typeof tx.transaction_content !== 'string' || typeof tx.transaction_date !== 'string') return null;
    const content = tx.transaction_content.toUpperCase();
    if (content.match(/ORD[\s-]*\d{13}/g)?.length !== 1) return null;
    const ref = content.match(/ORD[\s-]*(\d{13})[\s-]*([0-9A-F]{6})(?![A-Z0-9])/);
    if (!ref) return null;
    const [, millis, suffix] = ref;
    const date = tx.transaction_date;
    if (!/^\d{4}-\d\d-\d\d(?: \d\d:\d\d:\d\d|T\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d))$/.test(date)) return null;
    const paidAt = Date.parse(/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(date) ? date.replace(' ', 'T') + '+07:00' : date);
    if (!Number.isFinite(paidAt) || paidAt > now + 60000) return null;
    return { orderId: 'ORD-' + millis + '-' + suffix, transactionId: tx.id.toLowerCase(), amount: tx.amount_in, paidAt };
}

function recordReceipt(state, receipt, account) {
    const order = state.orders.find(item => item.id === receipt.orderId);
    const payment = order?.payment;
    if (!order || order.status === 'Đã hủy' || order.paymentMethod !== 'BANK' || payment?.method !== 'BANK'
        || payment.bank !== account.bank || payment.accountNo !== account.accountNo
        || ![WAITING, REVIEW].includes(payment.status) || payment.sepayTransactionId
        || receipt.amount !== Number(order.total) || !Number.isFinite(Date.parse(order.createdAt))
        || receipt.paidAt < Math.floor(Date.parse(order.createdAt) / 1000) * 1000
        || state.orders.some(item => item.payment?.sepayTransactionId === receipt.transactionId)) return false;
    payment.status = PAID;
    payment.note = 'SportStore đã nhận đủ tiền chuyển khoản.';
    payment.sepayTransactionId = receipt.transactionId;
    payment.sepayPaidAt = new Date(receipt.paidAt).toISOString();
    order.updatedAt = new Date().toISOString();
    return true;
}

async function* pages(request, endpoint, params, token) {
    for (let page = 1; ; page++) {
        const url = new URL('https://userapi.sepay.vn/v2/' + endpoint);
        url.search = new URLSearchParams({ ...params, page, per_page: 100 });
        const response = await request(url, {
            method: 'GET', redirect: 'error', headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
            signal: AbortSignal.timeout(8000)
        });
        if (!response.ok) {
            const error = new Error('SePay HTTP ' + response.status);
            error.status = response.status;
            error.retryAfter = Number(response.headers.get('retry-after')) || 0;
            throw error;
        }
        const body = await response.json();
        if (body.status !== 'success' || !Array.isArray(body.data)) throw new Error('Invalid SePay response');
        yield body.data;
        const pagination = body.meta?.pagination;
        if (!pagination?.has_more && !(page < Number(pagination?.last_page))) return;
        if (Number(pagination.current_page) !== page || !body.data.length) throw new Error('Invalid SePay pagination');
        await wait(450);
    }
}

async function resolveAccount(settings, request) {
    const matches = [];
    for await (const accounts of pages(request, 'bank-accounts', { active: 1 }, settings.token)) {
        for (const account of accounts) {
            const sameBank = [account.bank_bin, account.bank_code, account.bank_short_name]
                .some(code => String(code || '').trim().toUpperCase() === settings.bank.toUpperCase());
            if (sameBank && !account.va_only && account.account_number === settings.accountNo
                && Number(account.active) === 1 && UUID.test(account.id)
                && (!settings.selectedId || settings.selectedId === account.id)) matches.push(account.id);
        }
    }
    if (matches.length !== 1) throw Object.assign(new Error('SePay account mismatch'), { code: 'ACCOUNT_MISMATCH' });
    return { bank: settings.bank, accountNo: settings.accountNo, id: matches[0] };
}

// One server-side scan serves all open orders, including customers who closed their browser.
function createReconciler(settings, request = globalThis.fetch) {
    let account;
    let accountExpires = 0;
    let lastScan = 0;
    let lastFullScan = 0;
    return async function scan() {
        const now = Date.now();
        if (!account || now >= accountExpires) {
            const active = await resolveAccount(settings, request);
            if (active.id !== account?.id) lastFullScan = 0;
            account = active;
            accountExpires = now + 10 * 60 * 1000;
        }
        const ids = await store.pendingBankOrders(account.bank, account.accountNo, WAITING, REVIEW);
        const pending = new Set(ids.filter(id => ORDER_ID.test(id)));
        if (!pending.size) return;
        // Overlap scans for late reports and recheck the entire outstanding period once an hour.
        const fullScan = now - lastFullScan >= 3600000;
        const oldest = Array.from(pending).reduce((min, id) => Math.min(min, Number(id.slice(4, 17))), now);
        const from = Math.max(oldest, fullScan ? 0 : lastScan - 300000);
        const params = {
            bank_account_id: account.id, transfer_type: 'in', transaction_content: 'ORD', timestamp_format: 'iso8601',
            transaction_date_from: new Date(from + 7 * 3600000).toISOString().slice(0, 19).replace('T', ' ')
        };
        for await (const entries of pages(request, 'transactions', params, settings.token)) {
            const receipts = entries.map(entry => receiptFromTransaction(entry, account, now))
                .filter(receipt => receipt && pending.has(receipt.orderId));
            if (!receipts.length) continue;
            // No network call while the store's write lock is held. Recheck every field after locking.
            await store.updateStore(state => {
                for (const receipt of receipts) {
                    if (recordReceipt(state, receipt, account)) pending.delete(receipt.orderId);
                }
            });
        }
        lastScan = now;
        if (fullScan) lastFullScan = now;
    };
}

let delayed = false;
function statusFor(order) {
    const settings = config();
    const automatic = Boolean(settings && ORDER_ID.test(order.id) && order.payment?.bank === settings.bank
        && order.payment.accountNo === settings.accountNo);
    return { automatic, delayed: automatic && delayed && order.payment.status !== PAID };
}

function start() {
    const settings = config();
    if (!settings) {
        console.info('VietQR đang đối soát thủ công. Để bật tự động, cấu hình SePay và tài khoản nhận trong .env.');
        return () => {};
    }
    let scan = createReconciler(settings);
    let stopped = false;
    let timer;
    let failures = 0;
    let connected = false;
    async function poll() {
        let delay = POLL_MS;
        try {
            await scan();
            if (!connected || failures) console.info('Đã kết nối SePay. Đối soát VietQR tự động đang chạy.');
            connected = true;
            failures = 0;
            delayed = false;
        } catch (error) {
            delayed = true;
            scan = createReconciler(settings);
            failures++;
            delay = Math.max(Math.min(POLL_MS * 2 ** Math.min(failures, 5), 120000), (error.retryAfter || 0) * 1000);
            if (failures === 1 || failures % 10 === 0) {
                const reason = error.status || error.code || 'UNAVAILABLE';
                console.warn('Tạm hoãn đối soát VietQR (' + reason + '). Kiểm tra SePay, tài khoản nhận và MySQL.');
            }
        }
        if (!stopped) timer = setTimeout(poll, delay);
    }
    poll();
    return () => { stopped = true; clearTimeout(timer); };
}

module.exports = { WAITING, REVIEW, PAID, transferMemo, statusFor, start, createReconciler };
