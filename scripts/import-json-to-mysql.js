require('dotenv').config({ path: require('node:path').join(__dirname, '..', '.env') });

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { getPool, transaction } = require('../backend/db');

const root = path.join(__dirname, '..');
const sourcePath = path.join(root, 'data', 'store.json');
const reportDirectory = path.join(root, 'migration-reports');

function list(value) { return Array.isArray(value) ? value : []; }
function stringId(value) { return value == null ? '' : String(value); }
function mysqlDate(value) {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 23).replace('T', ' ');
}
function placeholders(count) { return Array.from({ length: count }, () => '?').join(','); }

function assertUnique(values, label) {
    const seen = new Set();
    for (const value of values) {
        if (value == null || value === '') continue;
        const key = String(value).toLocaleLowerCase('vi');
        if (seen.has(key)) throw new Error(`Dữ liệu nguồn có ${label} bị trùng.`);
        seen.add(key);
    }
}

function prepare(source) {
    const customers = list(source.customers);
    const staffUsers = list(source.users);
    const accounts = [...customers, ...staffUsers];
    assertUnique(accounts.map(user => user.id), 'ID tài khoản');
    assertUnique(accounts.map(user => user.email), 'email tài khoản');
    assertUnique(list(source.products).map(item => item.id), 'ID sản phẩm');
    assertUnique(list(source.categories).map(item => item.id), 'ID danh mục');
    assertUnique(list(source.orders).map(item => item.id), 'ID đơn hàng');
    assertUnique(list(source.promotions).filter(item => item.code).map(item => item.code), 'mã khuyến mại');
    assertUnique(list(source.reviews).map(item => item.id), 'ID đánh giá');

    const categoriesByName = new Map(list(source.categories).map(category => [String(category.name).trim().toLocaleLowerCase('vi'), category]));
    const usersById = new Map(accounts.map(user => [stringId(user.id), user]));
    const usersByEmail = new Map(accounts.map(user => [String(user.email || '').trim().toLowerCase(), user]));
    const productsById = new Map(list(source.products).map(product => [stringId(product.id), product]));
    for (const product of list(source.products)) {
        if (!categoriesByName.has(String(product.category || '').trim().toLocaleLowerCase('vi'))) throw new Error(`Sản phẩm ${product.id} không có danh mục tương ứng.`);
    }
    for (const session of list(source.sessions)) {
        if (!usersById.has(stringId(session.userId))) throw new Error(`Phiên ${session.id} không có tài khoản tương ứng.`);
    }
    for (const order of list(source.orders)) {
        for (const line of list(order.items)) {
            if (!productsById.has(stringId(line.productId ?? line.id))) throw new Error(`Đơn ${order.id} có dòng hàng không tìm thấy sản phẩm.`);
        }
    }
    for (const cart of list(source.carts)) {
        if (!usersById.has(stringId(cart.customerId))) throw new Error('Giỏ hàng không có tài khoản tương ứng.');
        for (const line of list(cart.items)) {
            if (!productsById.has(stringId(line.productId ?? line.id))) throw new Error(`Giỏ của ${cart.customerId} có sản phẩm không tồn tại.`);
        }
    }
    for (const item of list(source.returns)) {
        if (!list(source.orders).some(order => stringId(order.id) === stringId(item.orderId))) throw new Error(`Yêu cầu đổi trả ${item.id} không có đơn hàng tương ứng.`);
    }
    for (const review of list(source.reviews)) {
        if (!review.id || !Number.isInteger(Number(review.rating)) || Number(review.rating) < 1 || Number(review.rating) > 5) throw new Error(`Đánh giá ${review.id || '(không có ID)'} thiếu ID hoặc có số sao không hợp lệ.`);
        if (!productsById.has(stringId(review.productId))) throw new Error(`Đánh giá ${review.id} không có sản phẩm tương ứng.`);
        if (review.userId && !usersById.has(stringId(review.userId))) throw new Error(`Đánh giá ${review.id} không có tài khoản tương ứng.`);
    }

    return { customers, staffUsers, accounts, categoriesByName, usersById, usersByEmail, productsById };
}

async function insert(connection, sql, rows, context) {
    for (const row of rows) {
        try { await connection.execute(sql, row.values); }
        catch (error) {
            const recordId = row.id ? ` (${row.id})` : '';
            const wrapped = new Error(`Lỗi import ${context}${recordId}: ${error.code || 'DB_ERROR'}.`);
            wrapped.code = error.code || 'DB_ERROR';
            wrapped.recordType = context;
            wrapped.recordId = row.id || '';
            throw wrapped;
        }
    }
}

async function verifyCount(connection, table, keyColumn, keys, expected, label) {
    if (!expected) return;
    const uniqueKeys = [...new Set(keys.map(stringId))];
    const [rows] = await connection.query(
        `SELECT COUNT(*) AS total FROM ${table} WHERE ${keyColumn} IN (${placeholders(uniqueKeys.length)})`, uniqueKeys
    );
    const actual = Number(rows[0]?.total || 0);
    if (actual !== expected) throw new Error(`Đối chiếu ${label}: nguồn ${expected}, MySQL ${actual}.`);
}

function sourceCounts(source, accounts) {
    const products = list(source.products);
    const orders = list(source.orders);
    const categories = list(source.categories);
    return {
        users: accounts.length,
        categories: categories.length,
        products: products.length,
        product_options: products.reduce((sum, product) => sum + list(product.sizes).length + list(product.colors).length, 0),
        sessions: list(source.sessions).length,
        addresses: list(source.customers).reduce((sum, customer) => sum + list(customer.addresses).length, 0),
        promotions: list(source.promotions).length,
        banners: list(source.banners).length,
        carts: list(source.carts).length,
        cart_items: list(source.carts).reduce((sum, cart) => sum + list(cart.items).length, 0),
        orders: orders.length,
        order_details: orders.reduce((sum, order) => sum + list(order.items).length, 0),
        order_status_history: orders.reduce((sum, order) => sum + list(order.statusHistory).length, 0),
        payments: orders.filter(order => order.payment).length,
        return_requests: list(source.returns).length,
        support_tickets: list(source.supportTickets).length,
        support_messages: list(source.supportTickets).reduce((sum, ticket) => sum + list(ticket.messages).length, 0),
        analytics_events: list(source.analyticsEvents).length,
        reviews: list(source.reviews).length
    };
}

async function importData(connection, source, prepared, counts) {
    const { accounts, categoriesByName, usersByEmail, productsById } = prepared;
    const categories = list(source.categories);
    const products = list(source.products);
    const orders = list(source.orders);
    const promotions = list(source.promotions);

    await insert(connection,
        'INSERT INTO users (id,name,email,phone,role,password_salt,password_hash,active,created_at,email_verified_at) VALUES (?,?,?,?,?,?,?,?,?,?)',
        accounts.map(user => ({ id: user.id, values: [String(user.id), user.name || '', String(user.email || '').trim().toLowerCase(), user.phone || '', user.role || 'customer', user.passwordSalt || '', user.passwordHash || '', user.active === false ? 0 : 1, mysqlDate(user.createdAt), mysqlDate(user.emailVerifiedAt || user.createdAt) || new Date()] })), 'users');

    await insert(connection,
        'INSERT INTO categories (id,name,active,created_at,updated_at) VALUES (?,?,?,?,?)',
        categories.map(category => ({ id: category.id, values: [Number(category.id), category.name, category.active === false ? 0 : 1, mysqlDate(category.createdAt), mysqlDate(category.updatedAt)] })), 'categories');

    await insert(connection,
        'INSERT INTO products (id,category_id,name,sport,brand,price,sale_price,stock,unit,image,image_fallback,description,specs,active,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
        products.map(product => {
            const category = categoriesByName.get(String(product.category || '').trim().toLocaleLowerCase('vi'));
            return { id: product.id, values: [Number(product.id), Number(category.id), product.name || '', product.sport || '', product.brand || '', Number(product.price || 0), Number(product.salePrice || 0), Number(product.stock || 0), product.unit || 'Cái', product.image || '', product.imageFallback || '', product.description || '', product.specs || '', product.active === false ? 0 : 1, mysqlDate(product.createdAt), mysqlDate(product.updatedAt)] };
        }), 'products');

    const optionRows = [];
    for (const product of products) {
        [...list(product.sizes).map(value => ['size', value]), ...list(product.colors).map(value => ['color', value])]
            .forEach(([type, value], index) => optionRows.push({ id: `${product.id}:${type}:${index}`, values: [Number(product.id), type, String(value), index] }));
    }
    await insert(connection, 'INSERT INTO product_options (product_id,option_type,option_value,sort_order) VALUES (?,?,?,?)', optionRows, 'product_options');

    await insert(connection,
        'INSERT INTO reviews (id,user_id,product_id,reviewer_name,rating,comment_text,created_at) VALUES (?,?,?,?,?,?,?)',
        list(source.reviews).map(review => ({ id: review.id, values: [String(review.id), review.userId ? String(review.userId) : null, Number(review.productId), review.name || 'Khách hàng', Number(review.rating), review.comment || '', mysqlDate(review.createdAt) || new Date()] })), 'reviews');

    const addressRows = [];
    for (const customer of list(source.customers)) {
        for (const address of list(customer.addresses)) addressRows.push({ id: address.id, values: [String(address.id), String(customer.id), address.name || customer.name || '', address.phone || customer.phone || '', address.address || '', address.isDefault ? 1 : 0, mysqlDate(address.createdAt)] });
    }
    await insert(connection, 'INSERT INTO addresses (id,user_id,name,phone,address,is_default,created_at) VALUES (?,?,?,?,?,?,?)', addressRows, 'addresses');

    await insert(connection,
        'INSERT INTO sessions (id,user_id,token_hash,expires_at) VALUES (?,?,?,?)',
        list(source.sessions).map(session => ({ id: session.id, values: [String(session.id), String(session.userId), session.tokenHash, mysqlDate(session.expiresAt)] })), 'sessions');

    await insert(connection,
        'INSERT INTO promotions (id,name,code,discount,type,scope_type,category_id,category_snapshot,product_id,product_id_snapshot,limit_count,used_count,active,start_at,end_at,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
        promotions.map(promotion => {
            const category = promotion.category ? categoriesByName.get(String(promotion.category).trim().toLocaleLowerCase('vi')) : null;
            const productId = promotion.productId ? Number(promotion.productId) : null;
            const scopeType = productId ? 'product' : category ? 'category' : 'store';
            return { id: promotion.id, values: [String(promotion.id), promotion.name || '', promotion.code || null, Number(promotion.discount || 0), promotion.type || 'Voucher', scopeType, category ? Number(category.id) : null, promotion.category || '', productId, promotion.productId ? String(promotion.productId) : '', Number(promotion.limit || 0), Number(promotion.used || 0), promotion.active === false ? 0 : 1, mysqlDate(promotion.startAt), mysqlDate(promotion.endAt), mysqlDate(promotion.createdAt)] };
        }), 'promotions');

    await insert(connection,
        'INSERT INTO banners (id,active,eyebrow,title,subtitle,cta_label,cta_url,image) VALUES (?,?,?,?,?,?,?,?)',
        list(source.banners).map(banner => ({ id: banner.id, values: [String(banner.id), banner.active === false ? 0 : 1, banner.eyebrow || '', banner.title || '', banner.subtitle || '', banner.ctaLabel || '', banner.ctaUrl || '', banner.image || ''] })), 'banners');

    await insert(connection,
        'INSERT INTO carts (customer_id,updated_at) VALUES (?,?)',
        list(source.carts).map(cart => ({ id: cart.customerId, values: [String(cart.customerId), mysqlDate(cart.updatedAt)] })), 'carts');
    const cartItemRows = list(source.carts).flatMap(cart => list(cart.items).map(item => {
        const id = item.productId ?? item.id;
        const product = productsById.get(stringId(id));
        return { id: `${cart.customerId}:${id}:${item.size || ''}:${item.color || ''}`, values: [String(cart.customerId), product ? Number(product.id) : null, stringId(id), stringId(item.id), item.name || product?.name || '', Number(item.price || product?.price || 0), Number(item.quantity || 0), item.size || '', item.color || ''] };
    }));
    await insert(connection, 'INSERT INTO cart_items (customer_id,product_id,product_id_snapshot,client_item_id,product_name_snapshot,unit_price_snapshot,quantity,size,color) VALUES (?,?,?,?,?,?,?,?,?)', cartItemRows, 'cart_items');

    const orderUsers = new Map(accounts.map(user => [String(user.email || '').trim().toLowerCase(), user]));
    await insert(connection,
        'INSERT INTO orders (id,user_id,customer_email,recipient_name,phone,address,payment_method,status,subtotal,discount,voucher_code,total,stock_deducted,stock_restored,confirmed_at,confirmed_by,completed_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
        orders.map(order => {
            const user = (order.customerId && prepared.usersById.get(String(order.customerId))) || orderUsers.get(String(order.customerEmail || '').trim().toLowerCase());
            return { id: order.id, values: [String(order.id), user?.id || null, String(order.customerEmail || '').trim().toLowerCase(), order.name || '', order.phone || '', order.address || '', order.paymentMethod || 'COD', order.status || 'Đã tiếp nhận', Number(order.subtotal || 0), Number(order.discount || 0), order.voucherCode || '', Number(order.total || 0), order.stockDeducted ? 1 : 0, order.stockRestored ? 1 : 0, mysqlDate(order.confirmedAt), order.confirmedBy || '', mysqlDate(order.completedAt), mysqlDate(order.createdAt), mysqlDate(order.updatedAt)] };
        }), 'orders');

    const orderDetails = orders.flatMap(order => list(order.items).map((item, lineNumber) => {
        const id = item.productId ?? item.id;
        const product = productsById.get(stringId(id));
        return { id: `${order.id}:${id}:${item.size || ''}:${item.color || ''}`, values: [String(order.id), lineNumber, product ? Number(product.id) : null, stringId(id), item.name || product?.name || '', Number(item.price || 0), Number(item.quantity || 0), item.size || '', item.color || ''] };
    }));
    await insert(connection, 'INSERT INTO order_details (order_id,line_number,product_id,product_id_snapshot,product_name_snapshot,unit_price,quantity,size,color) VALUES (?,?,?,?,?,?,?,?,?)', orderDetails, 'order_details');

    const histories = orders.flatMap(order => list(order.statusHistory).map((item, sequence) => ({ id: order.id, values: [String(order.id), sequence, item.status || '', mysqlDate(item.at) || mysqlDate(order.createdAt), item.by || ''] })));
    await insert(connection, 'INSERT INTO order_status_history (order_id,sequence_no,status,changed_at,changed_by) VALUES (?,?,?,?,?)', histories, 'order_status_history');

    const payments = orders.filter(order => order.payment).map(order => {
        const payment = order.payment;
        return { id: order.id, values: [String(order.id), payment.method || order.paymentMethod || 'COD', payment.status || '', payment.qrUrl || null, payment.bank || '', payment.accountNo || '', payment.accountName || '', payment.note || '', mysqlDate(order.createdAt), mysqlDate(order.updatedAt)] };
    });
    await insert(connection, 'INSERT INTO payments (order_id,method,status,qr_url,bank,account_no,account_name,note,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)', payments, 'payments');

    await insert(connection,
        'INSERT INTO return_requests (id,order_id,customer_id,customer_email,customer_name,product_id,product_id_snapshot,product_name_snapshot,quantity,reason,status,staff_note,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
        list(source.returns).map(item => {
            const product = productsById.get(stringId(item.productId));
            return { id: item.id, values: [String(item.id), String(item.orderId), item.customerId && prepared.usersById.has(String(item.customerId)) ? String(item.customerId) : null, String(item.customerEmail || '').trim().toLowerCase(), item.customerName || '', product ? Number(product.id) : null, stringId(item.productId), item.productName || product?.name || '', Number(item.quantity || 0), item.reason || '', item.status || 'Chờ xử lý', item.staffNote || '', mysqlDate(item.createdAt), mysqlDate(item.updatedAt)] };
        }), 'return_requests');

    await insert(connection,
        'INSERT INTO support_tickets (id,customer_token,name,email,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?)',
        list(source.supportTickets).map(ticket => ({ id: ticket.id, values: [String(ticket.id), ticket.customerToken, ticket.name || '', String(ticket.email || '').trim().toLowerCase(), ticket.status || 'Chờ nhân viên', mysqlDate(ticket.createdAt), mysqlDate(ticket.updatedAt)] })), 'support_tickets');
    const messages = list(source.supportTickets).flatMap(ticket => list(ticket.messages).map((message, sequence) => ({ id: ticket.id, values: [String(ticket.id), sequence, message.role || 'customer', message.text || '', mysqlDate(message.createdAt)] })));
    await insert(connection, 'INSERT INTO support_messages (ticket_id,sequence_no,role,message_text,created_at) VALUES (?,?,?,?,?)', messages, 'support_messages');

    await insert(connection,
        'INSERT INTO analytics_events (id,event_type,product_id,product_id_snapshot,quantity,session_hash,occurred_at) VALUES (?,?,?,?,?,?,?)',
        list(source.analyticsEvents).map(event => {
            const product = productsById.get(stringId(event.productId));
            return { id: event.id, values: [String(event.id), event.type || '', product ? Number(product.id) : null, stringId(event.productId), Number(event.quantity || 0), event.sessionHash || '', mysqlDate(event.at) || new Date().toISOString().slice(0, 23).replace('T', ' ')] };
        }), 'analytics_events');

    const expected = [
        ['users', 'id', accounts.map(item => item.id), counts.users],
        ['categories', 'id', categories.map(item => item.id), counts.categories],
        ['products', 'id', products.map(item => item.id), counts.products],
        ['sessions', 'id', list(source.sessions).map(item => item.id), counts.sessions],
        ['addresses', 'id', list(source.customers).flatMap(item => list(item.addresses).map(address => address.id)), counts.addresses],
        ['promotions', 'id', promotions.map(item => item.id), counts.promotions],
        ['banners', 'id', list(source.banners).map(item => item.id), counts.banners],
        ['carts', 'customer_id', list(source.carts).map(item => item.customerId), counts.carts],
        ['orders', 'id', orders.map(item => item.id), counts.orders],
        ['return_requests', 'id', list(source.returns).map(item => item.id), counts.return_requests],
        ['support_tickets', 'id', list(source.supportTickets).map(item => item.id), counts.support_tickets],
        ['analytics_events', 'id', list(source.analyticsEvents).map(item => item.id), counts.analytics_events],
        ['reviews', 'id', list(source.reviews).map(item => item.id), counts.reviews]
    ];
    for (const [table, keyColumn, keys, expectedCount] of expected) await verifyCount(connection, table, keyColumn, keys, expectedCount, table);

    const nestedChecks = [
        ['product_options', 'product_id', products.map(item => item.id), counts.product_options],
        ['cart_items', 'customer_id', list(source.carts).map(item => item.customerId), counts.cart_items],
        ['order_details', 'order_id', orders.map(item => item.id), counts.order_details],
        ['order_status_history', 'order_id', orders.map(item => item.id), counts.order_status_history],
        ['payments', 'order_id', payments.map(item => item.values[0]), counts.payments],
        ['support_messages', 'ticket_id', list(source.supportTickets).map(item => item.id), counts.support_messages]
    ];
    for (const [table, keyColumn, keys, expectedCount] of nestedChecks) {
        const [rows] = await connection.query(`SELECT COUNT(*) AS total FROM ${table} WHERE ${keyColumn} IN (${placeholders(keys.length || 1)})`, keys.length ? keys.map(stringId) : ['']);
        const actual = Number(rows[0]?.total || 0);
        if (actual !== expectedCount) throw new Error(`Đối chiếu ${table}: nguồn ${expectedCount}, MySQL ${actual}.`);
    }

    await connection.execute('INSERT INTO data_import_runs (source_name,source_sha256,source_counts) VALUES (?,?,?)', [path.relative(root, sourcePath), counts.sourceHash, JSON.stringify(counts)]);
}

async function main() {
    let pool;
    let counts = {};
    let reportPath;
    let transactionStarted = false;
    let transactionCommitted = false;
    try {
        const raw = fs.readFileSync(sourcePath);
        const hash = crypto.createHash('sha256').update(raw).digest('hex');
        reportPath = path.join(reportDirectory, `import-${hash.slice(0, 12)}.json`);
        fs.mkdirSync(reportDirectory, { recursive: true });
        const source = JSON.parse(raw.toString('utf8'));
        const prepared = prepare(source);
        counts = { ...sourceCounts(source, prepared.accounts), sourceHash: hash };
        pool = getPool();
        const [prior] = await pool.execute('SELECT id FROM data_import_runs WHERE source_sha256 = ?', [hash]);
        if (prior.length) {
            const report = { status: 'already_imported', source: path.relative(root, sourcePath), counts, importedAt: new Date().toISOString(), errors: [] };
            fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
            console.log(`File JSON này đã import trước đó. Không thêm bản ghi trùng. Báo cáo: ${path.relative(root, reportPath)}`);
            return;
        }

        transactionStarted = true;
        await transaction(connection => importData(connection, source, prepared, counts));
        transactionCommitted = true;
        const report = { status: 'imported', source: path.relative(root, sourcePath), counts, importedAt: new Date().toISOString(), errors: [] };
        fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
        console.log('Đã import và đối chiếu dữ liệu JSON → MySQL.');
        console.log(JSON.stringify(counts, null, 2));
        console.log(`Báo cáo: ${path.relative(root, reportPath)}`);
    } catch (error) {
        if (!reportPath && fs.existsSync(sourcePath)) {
            const hash = crypto.createHash('sha256').update(fs.readFileSync(sourcePath)).digest('hex');
            reportPath = path.join(reportDirectory, `import-${hash.slice(0, 12)}.json`);
        }
        if (reportPath) {
            fs.mkdirSync(reportDirectory, { recursive: true });
            const status = transactionCommitted ? 'imported_report_failed' : transactionStarted ? 'failed_rolled_back' : 'failed_before_import';
            const report = { status, source: path.relative(root, sourcePath), counts, errorCode: error.code || 'IMPORT_ERROR', error: error.message, importedAt: new Date().toISOString() };
            fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
        }
        throw error;
    } finally {
        if (pool) await pool.end();
    }
}

main().catch(error => {
    console.error(`Import thất bại; dữ liệu trong transaction đã được rollback nếu có thể. ${error.message}`);
    process.exitCode = 1;
});
