require('dotenv').config({ path: require('node:path').join(__dirname, '..', '.env') });

const crypto = require('node:crypto');
const { checkSchema, closePool, getPool, transaction } = require('../backend/db');

const PREFIX = 'DEMO-REC-';
const SEGMENTS = [
    { sport: 'Chạy bộ', category: 'Giày thể thao', budget: 2400000 },
    { sport: 'Chạy bộ', category: 'Quần áo thể thao', budget: 1200000 },
    { sport: 'Chạy bộ', category: 'Phụ kiện', budget: 900000 },
    { sport: 'Gym & Fitness', category: 'Dụng cụ tập luyện', budget: 1500000 },
    { sport: 'Gym & Fitness', category: 'Quần áo thể thao', budget: 1300000 },
    { sport: 'Bóng đá', category: 'Giày thể thao', budget: 2500000 },
    { sport: 'Bóng đá', category: 'Dụng cụ tập luyện', budget: 1600000 },
    { sport: 'Cầu lông', category: 'Dụng cụ tập luyện', budget: 2500000 },
    { sport: 'Bóng rổ', category: 'Dụng cụ tập luyện', budget: 1800000 },
    { sport: 'Bóng chuyền', category: 'Dụng cụ tập luyện', budget: 1500000 },
    { sport: 'Bơi lội', category: 'Phụ kiện', budget: 1200000 },
    { sport: 'Yoga & Pilates', category: 'Dụng cụ tập luyện', budget: 1100000 },
    { sport: 'Tennis', category: 'Giày thể thao', budget: 2800000 },
    { sport: 'Futsal', category: 'Giày thể thao', budget: 2200000 }
];

function normalize(value) {
    return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('vi').replace(/[^a-z0-9]+/g, ' ').trim();
}

function selectSegmentProducts(products, segment, variant) {
    const requestedSport = normalize(segment.sport);
    const requestedCategory = normalize(segment.category);
    const sportProducts = products.filter(product => normalize(product.sport) === requestedSport);
    const sportOrMultisport = sportProducts.length ? sportProducts : products.filter(product => ['da mon', 'multi sport'].includes(normalize(product.sport)));
    const categoryProducts = sportOrMultisport.filter(product => normalize(product.category) === requestedCategory);
    const pool = (categoryProducts.length >= 2 ? categoryProducts : sportOrMultisport.length ? sportOrMultisport : products)
        .slice().sort((first, second) => Number(first.id) - Number(second.id));
    const affordable = pool.filter(product => Number(product.price) <= segment.budget);
    const choices = affordable.length >= 2 ? affordable : pool;
    if (!choices.length) return [];

    // Keep one common item between the two personas in each segment so user-based CF has overlap.
    const sharedIndex = (SEGMENTS.indexOf(segment) * 3) % choices.length;
    const primary = choices[sharedIndex];
    const secondary = choices[(sharedIndex + variant + 1) % choices.length] || primary;
    const tertiary = choices[(sharedIndex + variant + 2) % choices.length] || secondary;
    return [...new Map([primary, secondary, tertiary].filter(Boolean).map(product => [String(product.id), product])).values()].slice(0, 3);
}

function seedAccounts() {
    return SEGMENTS.flatMap((segment, segmentIndex) => [0, 1].map(variant => {
        const serial = segmentIndex * 2 + variant + 1;
        const id = `${PREFIX}CUS-${String(serial).padStart(3, '0')}`;
        const createdAt = new Date(Date.now() - (180 - serial * 2) * 86400000);
        const salt = crypto.randomBytes(16).toString('hex');
        const unknownPassword = crypto.randomBytes(48).toString('hex');
        const passwordHash = crypto.scryptSync(unknownPassword, salt, 64).toString('hex');
        return {
            id,
            name: `Khách mô phỏng ${String(serial).padStart(2, '0')}`,
            email: `virtual-customer-${String(serial).padStart(3, '0')}@demo.invalid`,
            phone: `DEMO-${String(serial).padStart(6, '0')}`,
            salt,
            passwordHash,
            createdAt,
            segment,
            segmentIndex,
            variant
        };
    }));
}

function createOrders(account, products) {
    if (!products.length) throw new Error(`Không tìm thấy sản phẩm để tạo dữ liệu cho ${account.name}.`);
    const primary = products[0];
    const secondary = products[1] || primary;
    const tertiary = products[2] || secondary;
    const orderItems = [[primary, secondary], [primary, tertiary]];
    return orderItems.map((items, orderIndex) => {
        const createdAt = new Date(account.createdAt.getTime() + (65 + orderIndex * 20 + account.variant * 7) * 86400000);
        const lines = [...new Map(items.map(product => [String(product.id), product])).values()].map(product => ({
            product,
            unitPrice: Number(product.sale_price) > 0 && Number(product.sale_price) < Number(product.price) ? Number(product.sale_price) : Number(product.price),
            quantity: 1
        }));
        const total = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
        const id = `${PREFIX}ORD-${String(account.id).replace(`${PREFIX}CUS-`, '')}-${String(orderIndex + 1).padStart(2, '0')}`;
        const confirmedAt = new Date(createdAt.getTime() + 60 * 60 * 1000);
        const completedAt = new Date(createdAt.getTime() + 3 * 60 * 60 * 1000);
        return {
            id, account, createdAt, total, lines,
            orderValues: [id, account.id, account.email, account.name, '0000000000', 'Đơn mô phỏng phục vụ đồ án, không giao hàng', 'COD', 'Đã hoàn tất', total, 0, '', total, 0, 0, completedAt, 'Dữ liệu mô phỏng', confirmedAt, createdAt, completedAt, null, null]
        };
    });
}

async function seed() {
    if (process.env.NODE_ENV === 'production') throw new Error('Không chạy seed khách mô phỏng khi NODE_ENV=production.');
    await checkSchema();
    const pool = getPool();
    const [productRows] = await pool.execute(`SELECT p.id,p.name,p.sport,p.price,p.sale_price,p.stock,c.name AS category
        FROM products p JOIN categories c ON c.id=p.category_id
        WHERE p.active=1 AND p.stock>0 ORDER BY p.id`);
    if (productRows.length < 2) throw new Error('Cần ít nhất 2 sản phẩm đang bán còn hàng trong MySQL trước khi tạo khách mô phỏng.');

    const accounts = seedAccounts();
    const accountProducts = new Map(accounts.map(account => [account.id, selectSegmentProducts(productRows, account.segment, account.variant)]));
    const orders = accounts.flatMap(account => createOrders(account, accountProducts.get(account.id)));
    const counts = await transaction(async connection => {
        const ids = accounts.map(account => account.id);
        const emails = accounts.map(account => account.email);
        const [existingUsers] = await connection.execute(
            `SELECT id,email,role,active,name FROM users WHERE id IN (${ids.map(() => '?').join(',')}) OR email IN (${emails.map(() => '?').join(',')}) FOR UPDATE`,
            [...ids, ...emails]
        );
        const existingById = new Map(existingUsers.map(user => [String(user.id), user]));
        const existingByEmail = new Map(existingUsers.map(user => [String(user.email).toLowerCase(), user]));
        const missingAccounts = accounts.filter(account => {
            const rowById = existingById.get(account.id);
            const rowByEmail = existingByEmail.get(account.email);
            const existing = rowById || rowByEmail;
            if (!existing) return true;
            if (rowById !== existing || rowByEmail !== existing || existing.role !== 'customer' || Number(existing.active) !== 0 || !String(existing.name).startsWith('Khách mô phỏng')) {
                throw new Error(`ID/email mô phỏng ${account.id} đã được dùng bởi tài khoản khác; dừng để tránh ghi đè.`);
            }
            return false;
        });
        for (const account of missingAccounts) {
            await connection.execute(`INSERT INTO users (id,name,email,phone,role,password_salt,password_hash,active,created_at,updated_at,email_verified_at)
                VALUES (?,?,?,?,'customer',?,?,0,?,?,?)`, [account.id, account.name, account.email, account.phone, account.salt, account.passwordHash, account.createdAt, account.createdAt, account.createdAt]);
        }

        const orderIds = orders.map(order => order.id);
        const [existingOrders] = await connection.execute(
            `SELECT id,user_id FROM orders WHERE id IN (${orderIds.map(() => '?').join(',')}) FOR UPDATE`, orderIds
        );
        const existingOrderMap = new Map(existingOrders.map(order => [String(order.id), String(order.user_id || '')]));
        let ordersAdded = 0;
        let orderLinesAdded = 0;
        for (const order of orders) {
            if (existingOrderMap.has(order.id)) {
                if (existingOrderMap.get(order.id) !== order.account.id) throw new Error(`Mã đơn mô phỏng ${order.id} đã thuộc tài khoản khác; dừng để tránh ghi đè.`);
                continue;
            }
            await connection.execute(`INSERT INTO orders (id,user_id,customer_email,recipient_name,phone,address,payment_method,status,subtotal,discount,voucher_code,total,stock_deducted,stock_restored,completed_at,confirmed_by,confirmed_at,created_at,updated_at,idempotency_key,request_hash)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, order.orderValues);
            const history = ['Đã tiếp nhận', 'Đã xác nhận', 'Đang giao hàng', 'Đã hoàn tất'];
            for (let index = 0; index < history.length; index += 1) {
                const changedAt = new Date(order.createdAt.getTime() + index * 60 * 60 * 1000);
                await connection.execute('INSERT INTO order_status_history (order_id,sequence_no,status,changed_at,changed_by) VALUES (?,?,?,?,?)',
                    [order.id, index + 1, history[index], changedAt, 'Dữ liệu mô phỏng']);
            }
            for (let index = 0; index < order.lines.length; index += 1) {
                const line = order.lines[index];
                await connection.execute(`INSERT INTO order_details (order_id,line_number,product_id,product_id_snapshot,product_name_snapshot,unit_price,quantity,size,color)
                    VALUES (?,?,?,?,?,?,?,'','')`, [order.id, index + 1, Number(line.product.id), String(line.product.id), line.product.name, line.unitPrice, line.quantity]);
                orderLinesAdded += 1;
            }
            ordersAdded += 1;
        }

        let cartsAdded = 0;
        for (const account of accounts.filter(item => item.segmentIndex % 2 === 0 && item.variant === 1)) {
            const cartItems = accountProducts.get(account.id).slice(1, 3);
            if (!cartItems.length) continue;
            const [cartResult] = await connection.execute('INSERT IGNORE INTO carts (customer_id,updated_at) VALUES (?,?)', [account.id, new Date()]);
            if (!cartResult.affectedRows) continue;
            for (const product of cartItems) {
                await connection.execute(`INSERT IGNORE INTO cart_items (customer_id,product_id,product_id_snapshot,client_item_id,product_name_snapshot,unit_price_snapshot,quantity,size,color)
                    VALUES (?,?,?,?,?,?,1,'','')`, [account.id, Number(product.id), String(product.id), `virtual-${product.id}`, product.name, Number(product.sale_price) > 0 ? Number(product.sale_price) : Number(product.price)]);
            }
            cartsAdded += 1;
        }
        return { customersAdded: missingAccounts.length, ordersAdded, orderLinesAdded, cartsAdded };
    });

    return counts;
}

seed()
    .then(counts => {
        console.log('Đã nạp dữ liệu khách mô phỏng cho recommender:', JSON.stringify(counts));
        console.log('Tài khoản mô phỏng bị khóa đăng nhập; đơn có tiền tố DEMO-REC- và không trừ tồn kho.');
    })
    .catch(error => {
        console.error(`Không thể nạp khách mô phỏng (${error.code || 'SEED_ERROR'}): ${error.message}`);
        process.exitCode = 1;
    })
    .finally(() => closePool().catch(() => {}));
