const { getPool, transaction } = require('./db');

function iso(value) {
    if (!value) return '';
    const date = value instanceof Date ? value : new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

function idValue(value) {
    if (value == null) return '';
    const text = String(value);
    return /^\d+$/.test(text) ? Number(text) : text;
}

function key(value) { return String(value ?? ''); }
function same(first, second) { return JSON.stringify(first) === JSON.stringify(second); }
function clone(value) { return JSON.parse(JSON.stringify(value)); }
function list(value) { return Array.isArray(value) ? value : []; }
function jsonList(value) {
    if (Array.isArray(value)) return value;
    if (typeof value !== 'string') return [];
    try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : []; } catch { return []; }
}

async function rows(connection, sql, values = []) {
    const [result] = connection ? await connection.execute(sql, values) : await getPool().execute(sql, values);
    return result;
}

function accountList(state) { return [...state.customers, ...state.users]; }
function categoryByName(state, name) {
    const normalized = String(name || '').trim().toLocaleLowerCase('vi');
    return state.categories.find(category => String(category.name || '').trim().toLocaleLowerCase('vi') === normalized);
}
function productById(state, productId) { return state.products.find(product => key(product.id) === key(productId)); }

async function loadState(connection) {
    const categoryRows = await rows(connection, 'SELECT id,name,active,created_at,updated_at FROM categories ORDER BY id');
    const userRows = await rows(connection, 'SELECT id,name,email,phone,role,password_salt,password_hash,active,created_at,updated_at,email_verified_at,email_verification_token_hash,email_verification_expires_at,password_reset_token_hash,password_reset_expires_at,mfa_enabled,mfa_secret_encrypted,mfa_pending_secret_encrypted,mfa_recovery_code_hashes,mfa_last_used_step FROM users ORDER BY created_at,id');
    const productRows = await rows(connection, 'SELECT p.*, c.name AS category FROM products p JOIN categories c ON c.id=p.category_id ORDER BY p.id');
    const optionRows = await rows(connection, 'SELECT product_id,option_type,option_value,sort_order FROM product_options ORDER BY product_id,option_type,sort_order,id');
    const addressRows = await rows(connection, 'SELECT id,user_id,name,phone,address,is_default,created_at FROM addresses ORDER BY user_id,is_default DESC,created_at,id');
    const sessionRows = await rows(connection, 'SELECT id,user_id,token_hash,expires_at FROM sessions');
    const promotionRows = await rows(connection, 'SELECT p.*, c.name AS category_name FROM promotions p LEFT JOIN categories c ON c.id=p.category_id ORDER BY p.created_at,p.id');
    const bannerRows = await rows(connection, 'SELECT id,active,eyebrow,title,subtitle,cta_label,cta_url,image FROM banners ORDER BY id');
    const cartRows = await rows(connection, 'SELECT customer_id,updated_at FROM carts ORDER BY customer_id');
    const cartItemRows = await rows(connection, 'SELECT customer_id,product_id_snapshot,client_item_id,product_name_snapshot,unit_price_snapshot,quantity,size,color FROM cart_items ORDER BY id');
    const orderRows = await rows(connection, 'SELECT * FROM orders ORDER BY created_at,id');
    const detailRows = await rows(connection, 'SELECT order_id,product_id_snapshot,product_name_snapshot,unit_price,quantity,size,color FROM order_details ORDER BY order_id,line_number');
    const historyRows = await rows(connection, 'SELECT order_id,status,changed_at,changed_by FROM order_status_history ORDER BY order_id,sequence_no');
    const paymentRows = await rows(connection, 'SELECT * FROM payments');
    const returnRows = await rows(connection, 'SELECT * FROM return_requests ORDER BY created_at,id');
    const ticketRows = await rows(connection, 'SELECT id,customer_token,name,email,status,created_at,updated_at FROM support_tickets ORDER BY created_at,id');
    const messageRows = await rows(connection, 'SELECT ticket_id,role,message_text,created_at FROM support_messages ORDER BY ticket_id,sequence_no');
    const eventRows = await rows(connection, 'SELECT id,event_type,product_id_snapshot,quantity,session_hash,occurred_at FROM analytics_events ORDER BY occurred_at,id');
    const reviewRows = await rows(connection, 'SELECT id,user_id,product_id,reviewer_name,rating,comment_text,created_at FROM reviews ORDER BY created_at,id');

    const state = {
        products: [], promotions: [], banners: [], orders: [], supportTickets: [], users: [], sessions: [],
        returns: [], categories: [], customers: [], carts: [], analyticsEvents: [], reviews: []
    };
    state.categories = categoryRows.map(row => ({ id: Number(row.id), name: row.name, active: Boolean(row.active), createdAt: iso(row.created_at), updatedAt: iso(row.updated_at) }));

    const accountMap = new Map();
    for (const row of userRows) {
        const account = {
            id: row.id, name: row.name, email: row.email, phone: row.phone || '', role: row.role,
            passwordSalt: row.password_salt, passwordHash: row.password_hash, active: Boolean(row.active),
            createdAt: iso(row.created_at), updatedAt: iso(row.updated_at),
            emailVerifiedAt: iso(row.email_verified_at),
            emailVerificationTokenHash: row.email_verification_token_hash || '',
            emailVerificationExpiresAt: iso(row.email_verification_expires_at),
            passwordResetTokenHash: row.password_reset_token_hash || '',
            passwordResetExpiresAt: iso(row.password_reset_expires_at),
            mfaEnabled: Boolean(row.mfa_enabled),
            mfaSecretEncrypted: row.mfa_secret_encrypted || '',
            mfaPendingSecretEncrypted: row.mfa_pending_secret_encrypted || '',
            mfaRecoveryCodeHashes: jsonList(row.mfa_recovery_code_hashes),
            mfaLastUsedStep: row.mfa_last_used_step == null ? -1 : Number(row.mfa_last_used_step),
            addresses: []
        };
        accountMap.set(key(row.id), account);
        (row.role === 'customer' ? state.customers : state.users).push(account);
    }
    for (const row of addressRows) {
        const customer = accountMap.get(key(row.user_id));
        if (customer) customer.addresses.push({ id: row.id, name: row.name, phone: row.phone, address: row.address, isDefault: Boolean(row.is_default), createdAt: iso(row.created_at) });
    }

    const optionsByProduct = new Map();
    for (const row of optionRows) {
        const productKey = key(row.product_id);
        const options = optionsByProduct.get(productKey) || { sizes: [], colors: [] };
        const target = row.option_type === 'size' ? options.sizes : options.colors;
        target.push(row.option_value);
        optionsByProduct.set(productKey, options);
    }
    state.products = productRows.map(row => {
        const options = optionsByProduct.get(key(row.id)) || { sizes: [], colors: [] };
        return {
            id: Number(row.id), name: row.name, category: row.category, sport: row.sport, brand: row.brand,
            price: Number(row.price), salePrice: Number(row.sale_price), stock: Number(row.stock), unit: row.unit,
            image: row.image, imageFallback: row.image_fallback, description: row.description, specs: row.specs,
            active: Boolean(row.active), createdAt: iso(row.created_at), updatedAt: iso(row.updated_at),
            sizes: options.sizes, colors: options.colors
        };
    });

    state.sessions = sessionRows.map(row => ({ id: row.id, userId: row.user_id, tokenHash: row.token_hash, expiresAt: iso(row.expires_at) }));
    state.promotions = promotionRows.map(row => ({
        id: row.id, name: row.name, code: row.code || '', discount: Number(row.discount), type: row.type,
        scopeType: row.scope_type || 'store', category: row.category_name || row.category_snapshot || '',
        productId: row.product_id == null ? (row.product_id_snapshot || '') : String(row.product_id),
        limit: Number(row.limit_count), used: Number(row.used_count), active: Boolean(row.active),
        startAt: iso(row.start_at), endAt: iso(row.end_at), createdAt: iso(row.created_at)
    }));
    state.banners = bannerRows.map(row => ({ id: row.id, active: Boolean(row.active), eyebrow: row.eyebrow, title: row.title, subtitle: row.subtitle, ctaLabel: row.cta_label, ctaUrl: row.cta_url, image: row.image }));

    const cartMap = new Map();
    state.carts = cartRows.map(row => {
        const cart = { customerId: row.customer_id, items: [], updatedAt: iso(row.updated_at) };
        cartMap.set(key(row.customer_id), cart);
        return cart;
    });
    for (const row of cartItemRows) {
        const cart = cartMap.get(key(row.customer_id));
        if (!cart) continue;
        const productId = idValue(row.product_id_snapshot);
        cart.items.push({
            id: idValue(row.client_item_id || row.product_id_snapshot), productId,
            name: row.product_name_snapshot, price: Number(row.unit_price_snapshot), quantity: Number(row.quantity),
            size: row.size || '', color: row.color || ''
        });
    }

    const orderMap = new Map();
    state.orders = orderRows.map(row => {
        const order = {
            id: row.id, customerId: row.user_id || '', customerEmail: row.customer_email, name: row.recipient_name,
            phone: row.phone, address: row.address, paymentMethod: row.payment_method, status: row.status,
            subtotal: Number(row.subtotal), discount: Number(row.discount), voucherCode: row.voucher_code || '',
            total: Number(row.total), stockDeducted: Boolean(row.stock_deducted), stockRestored: Boolean(row.stock_restored),
            confirmedAt: iso(row.confirmed_at), confirmedBy: row.confirmed_by || '', completedAt: iso(row.completed_at),
            createdAt: iso(row.created_at), updatedAt: iso(row.updated_at),
            idempotencyKey: row.idempotency_key || '', requestHash: row.request_hash || '', items: [], statusHistory: []
        };
        orderMap.set(key(row.id), order);
        return order;
    });
    for (const row of detailRows) {
        const order = orderMap.get(key(row.order_id));
        if (!order) continue;
        const productId = idValue(row.product_id_snapshot);
        order.items.push({ productId, id: productId, name: row.product_name_snapshot, price: Number(row.unit_price), quantity: Number(row.quantity), size: row.size || '', color: row.color || '' });
    }
    for (const row of historyRows) {
        const order = orderMap.get(key(row.order_id));
        if (order) order.statusHistory.push({ status: row.status, at: iso(row.changed_at), by: row.changed_by || '' });
    }
    for (const row of paymentRows) {
        const order = orderMap.get(key(row.order_id));
        if (order) order.payment = { method: row.method, status: row.status, qrUrl: row.qr_url || '', bank: row.bank || '', accountNo: row.account_no || '', accountName: row.account_name || '', note: row.note || '' };
        if (order && row.sepay_transaction_id) {
            order.payment.sepayTransactionId = row.sepay_transaction_id;
            order.payment.sepayPaidAt = iso(row.sepay_paid_at);
        }
    }

    state.returns = returnRows.map(row => ({
        id: row.id, orderId: row.order_id, customerId: row.customer_id || '', customerEmail: row.customer_email,
        customerName: row.customer_name, productId: idValue(row.product_id_snapshot), productName: row.product_name_snapshot,
        quantity: Number(row.quantity), reason: row.reason, status: row.status, staffNote: row.staff_note || '',
        createdAt: iso(row.created_at), updatedAt: iso(row.updated_at)
    }));
    const ticketMap = new Map();
    state.supportTickets = ticketRows.map(row => {
        const ticket = { id: row.id, customerToken: row.customer_token, name: row.name, email: row.email, status: row.status, messages: [], createdAt: iso(row.created_at), updatedAt: iso(row.updated_at) };
        ticketMap.set(key(row.id), ticket);
        return ticket;
    });
    for (const row of messageRows) {
        const ticket = ticketMap.get(key(row.ticket_id));
        if (ticket) ticket.messages.push({ role: row.role, text: row.message_text, createdAt: iso(row.created_at) });
    }
    state.analyticsEvents = eventRows.map(row => ({ id: row.id, type: row.event_type, productId: row.product_id_snapshot || '', quantity: Number(row.quantity), sessionHash: row.session_hash || '', at: iso(row.occurred_at) }));
    state.reviews = reviewRows.map(row => ({ id: row.id, userId: row.user_id || '', productId: Number(row.product_id), name: row.reviewer_name, rating: Number(row.rating), comment: row.comment_text, createdAt: iso(row.created_at) }));
    return state;
}

async function syncRows(connection, beforeRows, afterRows, getId, upsert, remove) {
    const before = new Map(beforeRows.map(item => [key(getId(item)), item]));
    const after = new Map(afterRows.map(item => [key(getId(item)), item]));
    for (const [id, item] of after) {
        if (!before.has(id) || !same(before.get(id), item)) await upsert(connection, item);
    }
    for (const [id, item] of before) if (!after.has(id)) await remove(connection, item);
}

async function upsertCategory(connection, category) {
    await connection.execute(`INSERT INTO categories (id,name,active,created_at,updated_at) VALUES (?,?,?,?,?)
        ON DUPLICATE KEY UPDATE name=VALUES(name),active=VALUES(active),updated_at=VALUES(updated_at)`,
    [Number(category.id), category.name, category.active === false ? 0 : 1, category.createdAt || null, category.updatedAt || null]);
}

async function upsertUser(connection, user) {
    await connection.execute(`INSERT INTO users (id,name,email,phone,role,password_salt,password_hash,active,created_at,updated_at,email_verified_at,email_verification_token_hash,email_verification_expires_at,password_reset_token_hash,password_reset_expires_at,mfa_enabled,mfa_secret_encrypted,mfa_pending_secret_encrypted,mfa_recovery_code_hashes,mfa_last_used_step) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        ON DUPLICATE KEY UPDATE name=VALUES(name),email=VALUES(email),phone=VALUES(phone),role=VALUES(role),password_salt=VALUES(password_salt),password_hash=VALUES(password_hash),active=VALUES(active),updated_at=VALUES(updated_at),email_verified_at=VALUES(email_verified_at),email_verification_token_hash=VALUES(email_verification_token_hash),email_verification_expires_at=VALUES(email_verification_expires_at),password_reset_token_hash=VALUES(password_reset_token_hash),password_reset_expires_at=VALUES(password_reset_expires_at),mfa_enabled=VALUES(mfa_enabled),mfa_secret_encrypted=VALUES(mfa_secret_encrypted),mfa_pending_secret_encrypted=VALUES(mfa_pending_secret_encrypted),mfa_recovery_code_hashes=VALUES(mfa_recovery_code_hashes),mfa_last_used_step=VALUES(mfa_last_used_step)`,
    [String(user.id), user.name || '', String(user.email || '').trim().toLowerCase(), user.phone || '', user.role || 'customer', user.passwordSalt || '', user.passwordHash || '', user.active === false ? 0 : 1, user.createdAt || null, user.updatedAt || null, user.emailVerifiedAt || null, user.emailVerificationTokenHash || null, user.emailVerificationExpiresAt || null, user.passwordResetTokenHash || null, user.passwordResetExpiresAt || null, user.mfaEnabled ? 1 : 0, user.mfaSecretEncrypted || null, user.mfaPendingSecretEncrypted || null, JSON.stringify(jsonList(user.mfaRecoveryCodeHashes)), Number.isSafeInteger(Number(user.mfaLastUsedStep)) && Number(user.mfaLastUsedStep) >= 0 ? Number(user.mfaLastUsedStep) : null]);
}

async function upsertProduct(connection, state, product) {
    const category = categoryByName(state, product.category);
    if (!category) throw new Error(`Sản phẩm ${product.id} chưa có danh mục trong MySQL.`);
    await connection.execute(`INSERT INTO products (id,category_id,name,sport,brand,price,sale_price,stock,unit,image,image_fallback,description,specs,active,created_at,updated_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE category_id=VALUES(category_id),name=VALUES(name),sport=VALUES(sport),brand=VALUES(brand),price=VALUES(price),sale_price=VALUES(sale_price),stock=VALUES(stock),unit=VALUES(unit),image=VALUES(image),image_fallback=VALUES(image_fallback),description=VALUES(description),specs=VALUES(specs),active=VALUES(active),updated_at=VALUES(updated_at)`,
    [Number(product.id), Number(category.id), product.name, product.sport || '', product.brand || '', Number(product.price), Number(product.salePrice || 0), Number(product.stock || 0), product.unit || 'Cái', product.image || '', product.imageFallback || '', product.description || '', product.specs || '', product.active === false ? 0 : 1, product.createdAt || null, product.updatedAt || null]);

    const desired = [
        ...list(product.sizes).map((value, index) => ({ type: 'size', value: String(value), index })),
        ...list(product.colors).map((value, index) => ({ type: 'color', value: String(value), index }))
    ];
    for (const type of ['size', 'color']) {
        const values = desired.filter(item => item.type === type);
        if (!values.length) await connection.execute('DELETE FROM product_options WHERE product_id=? AND option_type=?', [Number(product.id), type]);
        else {
            const params = values.map(item => item.value);
            await connection.execute(`DELETE FROM product_options WHERE product_id=? AND option_type=? AND option_value NOT IN (${params.map(() => '?').join(',')})`, [Number(product.id), type, ...params]);
            for (const item of values) await connection.execute(`INSERT INTO product_options (product_id,option_type,option_value,sort_order) VALUES (?,?,?,?)
                ON DUPLICATE KEY UPDATE sort_order=VALUES(sort_order)`, [Number(product.id), item.type, item.value, item.index]);
        }
    }
}

function promotionScope(promotion) {
    if (promotion.scopeType === 'product' || promotion.productId) return 'product';
    if (promotion.scopeType === 'category' || promotion.category) return 'category';
    return promotion.scopeType === 'store' ? 'store' : 'store';
}

async function upsertPromotion(connection, state, promotion) {
    const category = promotion.category ? categoryByName(state, promotion.category) : null;
    const product = promotion.productId ? productById(state, promotion.productId) : null;
    const scope = promotionScope(promotion);
    await connection.execute(`INSERT INTO promotions (id,name,code,discount,type,scope_type,category_id,category_snapshot,product_id,product_id_snapshot,limit_count,used_count,active,start_at,end_at,created_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE name=VALUES(name),code=VALUES(code),discount=VALUES(discount),type=VALUES(type),scope_type=VALUES(scope_type),category_id=VALUES(category_id),category_snapshot=VALUES(category_snapshot),product_id=VALUES(product_id),product_id_snapshot=VALUES(product_id_snapshot),limit_count=VALUES(limit_count),used_count=VALUES(used_count),active=VALUES(active),start_at=VALUES(start_at),end_at=VALUES(end_at)`,
    [String(promotion.id), promotion.name || '', promotion.code || null, Number(promotion.discount || 0), promotion.type || 'Voucher', scope,
        category ? Number(category.id) : null, promotion.category || '', product ? Number(product.id) : null,
        promotion.productId ? String(promotion.productId) : '', Number(promotion.limit || 0), Number(promotion.used || 0),
        promotion.active === false ? 0 : 1, promotion.startAt || null, promotion.endAt || null, promotion.createdAt || null]);
}

async function upsertBanner(connection, banner) {
    await connection.execute(`INSERT INTO banners (id,active,eyebrow,title,subtitle,cta_label,cta_url,image) VALUES (?,?,?,?,?,?,?,?)
        ON DUPLICATE KEY UPDATE active=VALUES(active),eyebrow=VALUES(eyebrow),title=VALUES(title),subtitle=VALUES(subtitle),cta_label=VALUES(cta_label),cta_url=VALUES(cta_url),image=VALUES(image)`,
    [String(banner.id), banner.active === false ? 0 : 1, banner.eyebrow || '', banner.title || '', banner.subtitle || '', banner.ctaLabel || '', banner.ctaUrl || '', banner.image || '']);
}

function cartLineKey(item) { return JSON.stringify([key(item.productId ?? item.id), item.size || '', item.color || '']); }

async function syncCart(connection, state, beforeCart, cart) {
    await connection.execute(`INSERT INTO carts (customer_id,updated_at) VALUES (?,?) ON DUPLICATE KEY UPDATE updated_at=VALUES(updated_at)`, [String(cart.customerId), cart.updatedAt || null]);
    const beforeItems = list(beforeCart?.items);
    const afterItems = list(cart.items);
    const before = new Map(beforeItems.map(item => [cartLineKey(item), item]));
    const after = new Map(afterItems.map(item => [cartLineKey(item), item]));
    for (const [lineKey, item] of after) {
        if (before.has(lineKey) && same(before.get(lineKey), item)) continue;
        const id = item.productId ?? item.id;
        const product = productById(state, id);
        await connection.execute(`INSERT INTO cart_items (customer_id,product_id,product_id_snapshot,client_item_id,product_name_snapshot,unit_price_snapshot,quantity,size,color)
            VALUES (?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE product_id=VALUES(product_id),client_item_id=VALUES(client_item_id),product_name_snapshot=VALUES(product_name_snapshot),unit_price_snapshot=VALUES(unit_price_snapshot),quantity=VALUES(quantity)`,
        [String(cart.customerId), product ? Number(product.id) : null, key(id), key(item.id), item.name || product?.name || '', Number(item.price || product?.price || 0), Number(item.quantity || 0), item.size || '', item.color || '']);
    }
    for (const [lineKey, item] of before) {
        if (after.has(lineKey)) continue;
        await connection.execute('DELETE FROM cart_items WHERE customer_id=? AND product_id_snapshot=? AND size=? AND color=?', [String(cart.customerId), key(item.productId ?? item.id), item.size || '', item.color || '']);
    }
}

function accountForOrder(state, order) {
    if (order.customerId) return accountList(state).find(user => key(user.id) === key(order.customerId));
    // A guest receipt belongs to the checkout browser even if the email already exists.
    if (order.customerId === '' && order.idempotencyKey) return null;
    const email = String(order.customerEmail || '').trim().toLowerCase();
    return accountList(state).find(user => String(user.email || '').trim().toLowerCase() === email);
}

async function syncOrder(connection, state, beforeOrder, order) {
    const account = accountForOrder(state, order);
    const orderValues = [account?.id || null, String(order.customerEmail || '').trim().toLowerCase(), order.name || '', order.phone || '', order.address || '', order.paymentMethod || 'COD', order.status || 'Đã tiếp nhận', Number(order.subtotal || 0), Number(order.discount || 0), order.voucherCode || '', Number(order.total || 0), order.stockDeducted ? 1 : 0, order.stockRestored ? 1 : 0, order.confirmedAt || null, order.confirmedBy || '', order.completedAt || null, order.createdAt || null, order.updatedAt || null, order.idempotencyKey || null, order.requestHash || null];
    if (!beforeOrder) {
        await connection.execute(`INSERT INTO orders (id,user_id,customer_email,recipient_name,phone,address,payment_method,status,subtotal,discount,voucher_code,total,stock_deducted,stock_restored,confirmed_at,confirmed_by,completed_at,created_at,updated_at,idempotency_key,request_hash)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [String(order.id), ...orderValues]);
    } else {
        await connection.execute(`UPDATE orders SET user_id=?,customer_email=?,recipient_name=?,phone=?,address=?,payment_method=?,status=?,subtotal=?,discount=?,voucher_code=?,total=?,stock_deducted=?,stock_restored=?,confirmed_at=?,confirmed_by=?,completed_at=?,created_at=?,updated_at=?,idempotency_key=?,request_hash=? WHERE id=?`, [...orderValues, String(order.id)]);
    }

    const oldItems = list(beforeOrder?.items);
    const newItems = list(order.items);
    for (let index = 0; index < newItems.length; index += 1) {
        const item = newItems[index];
        const previous = oldItems[index];
        if (previous && same(previous, item)) continue;
        const productId = item.productId ?? item.id;
        const product = productById(state, productId);
        await connection.execute(`INSERT INTO order_details (order_id,line_number,product_id,product_id_snapshot,product_name_snapshot,unit_price,quantity,size,color)
            VALUES (?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE product_id=VALUES(product_id),product_id_snapshot=VALUES(product_id_snapshot),product_name_snapshot=VALUES(product_name_snapshot),unit_price=VALUES(unit_price),quantity=VALUES(quantity),size=VALUES(size),color=VALUES(color)`,
        [String(order.id), index, product ? Number(product.id) : null, key(productId), item.name || product?.name || '', Number(item.price || 0), Number(item.quantity || 0), item.size || '', item.color || '']);
    }
    if (oldItems.length > newItems.length) await connection.execute('DELETE FROM order_details WHERE order_id=? AND line_number>=?', [String(order.id), newItems.length]);

    const oldHistory = list(beforeOrder?.statusHistory);
    const history = list(order.statusHistory);
    for (let index = 0; index < history.length; index += 1) {
        const item = history[index];
        if (oldHistory[index] && same(oldHistory[index], item)) continue;
        await connection.execute(`INSERT INTO order_status_history (order_id,sequence_no,status,changed_at,changed_by) VALUES (?,?,?,?,?)
            ON DUPLICATE KEY UPDATE status=VALUES(status),changed_at=VALUES(changed_at),changed_by=VALUES(changed_by)`,
        [String(order.id), index, item.status || '', item.at || order.createdAt || new Date(), item.by || '']);
    }
    if (oldHistory.length > history.length) await connection.execute('DELETE FROM order_status_history WHERE order_id=? AND sequence_no>=?', [String(order.id), history.length]);

    if (order.payment) {
        const payment = order.payment;
        await connection.execute(`INSERT INTO payments (order_id,method,status,qr_url,bank,account_no,account_name,note,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)
            ON DUPLICATE KEY UPDATE method=VALUES(method),status=VALUES(status),qr_url=VALUES(qr_url),bank=VALUES(bank),account_no=VALUES(account_no),account_name=VALUES(account_name),note=VALUES(note),updated_at=VALUES(updated_at)`,
        [String(order.id), payment.method || order.paymentMethod || 'COD', payment.status || '', payment.qrUrl || null, payment.bank || '', payment.accountNo || '', payment.accountName || '', payment.note || '', order.createdAt || null, order.updatedAt || null]);
        // Assign separately so a duplicate bank transaction can never upsert a different order.
        if (payment.sepayTransactionId && !beforeOrder?.payment?.sepayTransactionId) {
            const [updated] = await connection.execute(
                'UPDATE payments SET sepay_transaction_id=?,sepay_paid_at=? WHERE order_id=? AND sepay_transaction_id IS NULL',
                [payment.sepayTransactionId, new Date(payment.sepayPaidAt), String(order.id)]
            );
            if (updated.affectedRows !== 1) throw new Error('Giao dịch đã được ghi nhận.');
        }
    } else if (beforeOrder?.payment) await connection.execute('DELETE FROM payments WHERE order_id=?', [String(order.id)]);
}

async function upsertAddress(connection, userId, address) {
    await connection.execute(`INSERT INTO addresses (id,user_id,name,phone,address,is_default,created_at) VALUES (?,?,?,?,?,?,?)
        ON DUPLICATE KEY UPDATE user_id=VALUES(user_id),name=VALUES(name),phone=VALUES(phone),address=VALUES(address),is_default=VALUES(is_default)`,
    [String(address.id), String(userId), address.name || '', address.phone || '', address.address || '', address.isDefault ? 1 : 0, address.createdAt || null]);
}

async function syncReturn(connection, state, item) {
    const account = accountList(state).find(user => key(user.id) === key(item.customerId));
    const product = productById(state, item.productId);
    await connection.execute(`INSERT INTO return_requests (id,order_id,customer_id,customer_email,customer_name,product_id,product_id_snapshot,product_name_snapshot,quantity,reason,status,staff_note,created_at,updated_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE order_id=VALUES(order_id),customer_id=VALUES(customer_id),customer_email=VALUES(customer_email),customer_name=VALUES(customer_name),product_id=VALUES(product_id),product_id_snapshot=VALUES(product_id_snapshot),product_name_snapshot=VALUES(product_name_snapshot),quantity=VALUES(quantity),reason=VALUES(reason),status=VALUES(status),staff_note=VALUES(staff_note),updated_at=VALUES(updated_at)`,
    [String(item.id), String(item.orderId), account?.id || null, String(item.customerEmail || '').toLowerCase(), item.customerName || '', product ? Number(product.id) : null, key(item.productId), item.productName || product?.name || '', Number(item.quantity || 0), item.reason || '', item.status || 'Chờ xử lý', item.staffNote || '', item.createdAt || null, item.updatedAt || null]);
}

async function syncTicket(connection, beforeTicket, ticket) {
    await connection.execute(`INSERT INTO support_tickets (id,customer_token,name,email,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?)
        ON DUPLICATE KEY UPDATE customer_token=VALUES(customer_token),name=VALUES(name),email=VALUES(email),status=VALUES(status),updated_at=VALUES(updated_at)`,
    [String(ticket.id), ticket.customerToken, ticket.name || '', String(ticket.email || '').toLowerCase(), ticket.status || '', ticket.createdAt || null, ticket.updatedAt || null]);
    const beforeMessages = list(beforeTicket?.messages);
    const messages = list(ticket.messages);
    for (let index = 0; index < messages.length; index += 1) {
        const message = messages[index];
        if (beforeMessages[index] && same(beforeMessages[index], message)) continue;
        await connection.execute(`INSERT INTO support_messages (ticket_id,sequence_no,role,message_text,created_at) VALUES (?,?,?,?,?)
            ON DUPLICATE KEY UPDATE role=VALUES(role),message_text=VALUES(message_text),created_at=VALUES(created_at)`,
        [String(ticket.id), index, message.role || 'customer', message.text || '', message.createdAt || new Date()]);
    }
    if (beforeMessages.length > messages.length) await connection.execute('DELETE FROM support_messages WHERE ticket_id=? AND sequence_no>=?', [String(ticket.id), messages.length]);
}

async function upsertEvent(connection, event, state) {
    const product = productById(state, event.productId);
    await connection.execute(`INSERT INTO analytics_events (id,event_type,product_id,product_id_snapshot,quantity,session_hash,occurred_at) VALUES (?,?,?,?,?,?,?)
        ON DUPLICATE KEY UPDATE event_type=VALUES(event_type),product_id=VALUES(product_id),product_id_snapshot=VALUES(product_id_snapshot),quantity=VALUES(quantity),session_hash=VALUES(session_hash),occurred_at=VALUES(occurred_at)`,
    [String(event.id), event.type || '', product ? Number(product.id) : null, key(event.productId), Number(event.quantity || 0), event.sessionHash || '', event.at || new Date()]);
}

async function persistState(connection, before, state) {
    const beforeCategories = list(before.categories);
    const categories = list(state.categories);
    await syncRows(connection, beforeCategories, categories, item => item.id, upsertCategory,
        (conn, item) => conn.execute('DELETE FROM categories WHERE id=?', [Number(item.id)]));

    const beforeAccounts = accountList(before);
    const accounts = accountList(state);
    await syncRows(connection, beforeAccounts, accounts, item => item.id, upsertUser,
        (conn, item) => conn.execute('DELETE FROM users WHERE id=?', [String(item.id)]));

    await syncRows(connection, list(before.products), list(state.products), item => item.id,
        (conn, item) => upsertProduct(conn, state, item),
        (conn, item) => conn.execute('DELETE FROM products WHERE id=?', [Number(item.id)]));

    await syncRows(connection, list(before.sessions), list(state.sessions), item => item.id,
        (conn, item) => conn.execute(`INSERT INTO sessions (id,user_id,token_hash,expires_at) VALUES (?,?,?,?)
            ON DUPLICATE KEY UPDATE user_id=VALUES(user_id),token_hash=VALUES(token_hash),expires_at=VALUES(expires_at)`, [String(item.id), String(item.userId), item.tokenHash, item.expiresAt]),
        (conn, item) => conn.execute('DELETE FROM sessions WHERE id=?', [String(item.id)]));

    const beforeAddresses = list(before.customers).flatMap(user => list(user.addresses).map(address => ({ ...address, userId: user.id })));
    const addresses = list(state.customers).flatMap(user => list(user.addresses).map(address => ({ ...address, userId: user.id })));
    await syncRows(connection, beforeAddresses, addresses, item => item.id,
        (conn, item) => upsertAddress(conn, item.userId, item),
        (conn, item) => conn.execute('DELETE FROM addresses WHERE id=?', [String(item.id)]));

    await syncRows(connection, list(before.promotions), list(state.promotions), item => item.id,
        (conn, item) => upsertPromotion(conn, state, item),
        (conn, item) => conn.execute('DELETE FROM promotions WHERE id=?', [String(item.id)]));
    await syncRows(connection, list(before.banners), list(state.banners), item => item.id, upsertBanner,
        (conn, item) => conn.execute('DELETE FROM banners WHERE id=?', [String(item.id)]));

    const beforeCarts = new Map(list(before.carts).map(cart => [key(cart.customerId), cart]));
    const carts = new Map(list(state.carts).map(cart => [key(cart.customerId), cart]));
    for (const [customerId, cart] of carts) {
        const previous = beforeCarts.get(customerId);
        if (!previous || !same(previous, cart)) await syncCart(connection, state, previous, cart);
    }
    for (const [customerId] of beforeCarts) if (!carts.has(customerId)) await connection.execute('DELETE FROM carts WHERE customer_id=?', [customerId]);

    await syncRows(connection, list(before.orders), list(state.orders), item => item.id,
        (conn, item) => syncOrder(conn, state, list(before.orders).find(previous => key(previous.id) === key(item.id)), item),
        (conn, item) => conn.execute('DELETE FROM orders WHERE id=?', [String(item.id)]));

    await syncRows(connection, list(before.returns), list(state.returns), item => item.id,
        (conn, item) => syncReturn(conn, state, item),
        (conn, item) => conn.execute('DELETE FROM return_requests WHERE id=?', [String(item.id)]));

    await syncRows(connection, list(before.supportTickets), list(state.supportTickets), item => item.id,
        (conn, item) => syncTicket(conn, list(before.supportTickets).find(previous => key(previous.id) === key(item.id)), item),
        (conn, item) => conn.execute('DELETE FROM support_tickets WHERE id=?', [String(item.id)]));

    await syncRows(connection, list(before.analyticsEvents), list(state.analyticsEvents), item => item.id,
        (conn, item) => upsertEvent(conn, item, state),
        (conn, item) => conn.execute('DELETE FROM analytics_events WHERE id=?', [String(item.id)]));

    await syncRows(connection, list(before.reviews), list(state.reviews), item => item.id,
        (conn, item) => conn.execute(`INSERT INTO reviews (id,user_id,product_id,reviewer_name,rating,comment_text,created_at) VALUES (?,?,?,?,?,?,?)
            ON DUPLICATE KEY UPDATE user_id=VALUES(user_id),product_id=VALUES(product_id),reviewer_name=VALUES(reviewer_name),rating=VALUES(rating),comment_text=VALUES(comment_text)`,
        [String(item.id), item.userId || null, Number(item.productId), item.name || '', Number(item.rating), item.comment || '', item.createdAt || new Date()]),
        (conn, item) => conn.execute('DELETE FROM reviews WHERE id=?', [String(item.id)]));
}

async function readStore() {
    const connection = await getPool().getConnection();
    try {
        await connection.beginTransaction();
        const state = await loadState(connection);
        await connection.commit();
        return state;
    } catch (error) {
        try { await connection.rollback(); } catch (_) { /* keep original failure */ }
        throw error;
    } finally {
        connection.release();
    }
}

async function updateStore(update) {
    return transaction(async connection => {
        await connection.execute('SELECT id FROM store_write_lock WHERE id=1 FOR UPDATE');
        const before = await loadState(connection);
        const state = clone(before);
        const result = update(state);
        await persistState(connection, before, state);
        return result;
    });
}

async function readBankPaymentStatus(id, sessionHash) {
    const [row] = await rows(null, `SELECT o.id,o.user_id,o.idempotency_key,o.status,p.status AS payment_status,
        p.account_no,p.bank,u.id AS session_user
        FROM orders o JOIN payments p ON p.order_id=o.id
        LEFT JOIN sessions s ON s.user_id=o.user_id AND s.token_hash=? AND s.expires_at>UTC_TIMESTAMP(3)
        LEFT JOIN users u ON u.id=s.user_id AND u.active=1 AND u.role='customer'
        WHERE o.id=? AND o.payment_method='BANK' AND p.method='BANK'`, [sessionHash, id]);
    if (!row) return null;
    return {
        user: row.session_user ? { id: row.session_user, role: 'customer' } : null,
        order: { id: row.id, customerId: row.user_id, idempotencyKey: row.idempotency_key, status: row.status,
            payment: { status: row.payment_status, accountNo: row.account_no, bank: row.bank } }
    };
}

async function pendingBankOrders(bank, accountNo, waiting, review) {
    const result = await rows(null, `SELECT o.id FROM orders o JOIN payments p ON p.order_id=o.id
        WHERE o.payment_method='BANK' AND o.status<>'Đã hủy' AND p.method='BANK'
        AND p.bank=? AND p.account_no=? AND p.status IN (?,?) AND p.sepay_transaction_id IS NULL`,
    [bank, accountNo, waiting, review]);
    return result.map(row => row.id);
}

module.exports = { readStore, updateStore, readBankPaymentStatus, pendingBankOrders };
