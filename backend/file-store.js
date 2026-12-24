const fs = require('fs');
const path = require('path');
const { catalogImages, catalogImageFallbacks, additionalProducts } = require('./catalog-products');

const dataFile = process.env.SPORTSTORE_DATA_FILE
    ? path.resolve(process.env.SPORTSTORE_DATA_FILE)
    : path.join(__dirname, '..', 'data', 'store.json');
const dataDirectory = path.dirname(dataFile);

const initialState = {
    products: [
        { id: 1, name: 'Bóng Đá FIFA Quality Pro', category: 'Dụng cụ tập luyện', sport: 'Bóng đá', brand: 'Molten', price: 1250000, salePrice: 1090000, stock: 45, sizes: ['Size 5'], colors: ['Trắng', 'Vàng', 'Đỏ'], image: catalogImages.soccer, imageFallback: catalogImageFallbacks.soccer, description: 'Bóng thi đấu chất lượng cao với bề mặt bền bỉ, kiểm soát bóng ổn định và chống thấm nước.', specs: 'Size 5 · Da PU · Khâu nhiệt · Đạt chuẩn thi đấu', active: true },
        { id: 2, name: 'Vợt Cầu Lông Yonex Astrox', category: 'Dụng cụ tập luyện', sport: 'Cầu lông', brand: 'Yonex', price: 2150000, salePrice: 0, stock: 12, sizes: ['G4', 'G5'], colors: ['Đen', 'Xanh navy', 'Đỏ'], image: catalogImages.badminton, imageFallback: catalogImageFallbacks.badminton, description: 'Vợt cầu lông cân bằng, trợ lực tốt, phù hợp với lối chơi thiên công và luyện tập thường xuyên.', specs: 'Trọng lượng 4U · Cán G4/G5 · Thân vợt graphite', active: true },
        { id: 3, name: 'Tạ Đơn Rubber Hex 10kg', category: 'Dụng cụ tập luyện', sport: 'Gym & Fitness', brand: 'LivePro', price: 450000, salePrice: 0, stock: 5, sizes: ['10 kg'], colors: ['Đen', 'Đỏ'], image: catalogImages.gym, imageFallback: catalogImageFallbacks.gym, description: 'Tạ đơn bọc cao su chống trượt, thiết kế lục giác chống lăn, phù hợp tập luyện tại nhà.', specs: 'Khối lượng 10 kg · Lõi thép · Bọc cao su', active: true },
        { id: 4, name: 'Áo chạy bộ Aero Dry', category: 'Quần áo thể thao', sport: 'Chạy bộ', brand: 'Nike', price: 690000, salePrice: 590000, stock: 24, sizes: ['S', 'M', 'L', 'XL'], colors: ['Đen', 'Trắng', 'Xanh navy'], image: catalogImages.runningWear, imageFallback: catalogImageFallbacks.runningWear, description: 'Áo thể thao nhẹ, thoáng khí và nhanh khô, giúp bạn thoải mái trong từng buổi chạy.', specs: 'Polyester tái chế · Công nghệ thoát ẩm · Form regular', active: true },
        { id: 5, name: 'Giày chạy bộ Cloud Runner', category: 'Giày thể thao', sport: 'Chạy bộ', brand: 'Adidas', price: 1890000, salePrice: 1690000, stock: 18, sizes: ['39', '40', '41', '42', '43'], colors: ['Trắng', 'Đen', 'Xám'], image: catalogImages.running, imageFallback: catalogImageFallbacks.running, description: 'Giày chạy bộ đệm êm, bám đường tốt và hỗ trợ chuyển động tự nhiên trên nhiều cung đường.', specs: 'Đế cao su chống trượt · Thân mesh thoáng khí', active: true },
        { id: 6, name: 'Giày bóng đá sân cỏ nhân tạo TF', category: 'Giày thể thao', sport: 'Bóng đá', brand: 'Puma', price: 1450000, salePrice: 0, stock: 9, sizes: ['39', '40', '41', '42', '43'], colors: ['Đen', 'Đỏ', 'Xanh navy'], image: catalogImages.soccerBoots, imageFallback: catalogImageFallbacks.soccerBoots, description: 'Giày TF với đế bám sân nhân tạo, upper mềm giúp cảm giác bóng và di chuyển linh hoạt.', specs: 'Đế TF · Upper tổng hợp · Sân cỏ nhân tạo', active: true },
        { id: 7, name: 'Bình nước thể thao Sprint 750ml', category: 'Phụ kiện', sport: 'Đa môn', brand: 'Adidas', price: 290000, salePrice: 0, stock: 36, sizes: ['750 ml'], colors: ['Đen', 'Xanh dương', 'Trắng'], image: catalogImages.accessory, imageFallback: catalogImageFallbacks.accessory, description: 'Bình nước gọn nhẹ, nắp bật tiện dụng, dễ mang theo khi tập luyện và di chuyển.', specs: 'Dung tích 750 ml · Nhựa không BPA', active: true },
        { id: 8, name: 'Tất thể thao Performance', category: 'Phụ kiện', sport: 'Đa môn', brand: 'Nike', price: 220000, salePrice: 0, stock: 42, sizes: ['S', 'M', 'L'], colors: ['Đen', 'Trắng', 'Xám'], image: catalogImages.socks, imageFallback: catalogImageFallbacks.socks, description: 'Tất thể thao co giãn, đệm êm ở vùng chịu lực và thoáng khí khi vận động.', specs: 'Cotton pha sợi co giãn · Đệm lòng bàn chân', active: true },
        ...additionalProducts
    ],
    promotions: [
        { id: 'welcome10', name: 'Ưu đãi thành viên mới', code: 'MOVE10', discount: 10, type: 'Voucher', startAt: '', endAt: '', productId: '', limit: 0, used: 0, active: true },
        { id: 'flash-run', name: 'Flash Sale giờ vàng', code: 'FLASH15', discount: 15, type: 'Flash Sale', startAt: '', endAt: '', productId: '4', limit: 20, used: 0, active: true }
    ],
    banners: [
        { id: 'home-main', active: true, eyebrow: 'Trang bị cho phiên bản tốt nhất của bạn', title: 'Chơi hết mình. Nâng tầm phong độ.', subtitle: 'Thiết bị thể thao chất lượng cho mọi hành trình vận động — từ sân đấu đến phòng tập.', ctaLabel: 'Khám phá cửa hàng', ctaUrl: '/products', image: 'https://cdn.swanseacity.com/sites/default/files/styles/og_image_style_2_1/public/2024-07/DSC09564_0.jpg?h=a7f5b2ca&itok=axq81x9b' }
    ],
    categories: [],
    orders: [],
    returns: [],
    supportTickets: [],
    customers: [],
    users: [],
    sessions: [],
    carts: [],
    analyticsEvents: [],
    reviews: []
};

initialState.categories = [...new Set(initialState.products.map(product => product.category))]
    .map((name, index) => ({ id: index + 1, name, active: true }));

function clone(value) {
    return JSON.parse(JSON.stringify(value));
}

function ensureStore() {
    fs.mkdirSync(dataDirectory, { recursive: true });
    if (!fs.existsSync(dataFile)) writeStore(clone(initialState));
}

function readStore() {
    ensureStore();
    const state = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    let changed = false;
    const hadCategories = Array.isArray(state.categories);
    for (const key of Object.keys(initialState)) {
        if (!Array.isArray(state[key])) {
            state[key] = clone(initialState[key]);
            changed = true;
        }
    }
    if (!hadCategories) {
        state.categories = [...new Set(state.products.map(product => product.category).filter(Boolean))]
            .map((name, index) => ({ id: index + 1, name, active: true }));
        changed = true;
    }
    const customersById = new Set(state.customers.map(customer => String(customer.id)));
    const legacyCustomers = state.users.filter(user => user?.role === 'customer');
    for (const customer of legacyCustomers) {
        if (!customersById.has(String(customer.id))) state.customers.push(customer);
    }
    if (legacyCustomers.length) {
        state.users = state.users.filter(user => user?.role !== 'customer');
        changed = true;
    }
    for (const customer of state.customers) {
        if (!Array.isArray(customer.addresses)) {
            customer.addresses = [];
            changed = true;
        }
    }
    for (const product of state.products) {
        if (typeof product.unit !== 'string') {
            product.unit = 'Cái';
            changed = true;
        }
        if (typeof product.createdAt !== 'string') {
            product.createdAt = '';
            changed = true;
        }
        if (typeof product.updatedAt !== 'string') {
            product.updatedAt = '';
            changed = true;
        }
    }
    if (changed) writeStore(state);
    return state;
}

function writeStore(state) {
    fs.mkdirSync(dataDirectory, { recursive: true });
    const temporaryFile = `${dataFile}.tmp`;
    fs.writeFileSync(temporaryFile, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
    fs.renameSync(temporaryFile, dataFile);
}

function updateStore(update) {
    const state = readStore();
    const result = update(state);
    writeStore(state);
    return result;
}

function readBankPaymentStatus(id, sessionHash) {
    const state = readStore();
    const order = state.orders.find(item => item.id === id && item.paymentMethod === 'BANK' && item.payment?.method === 'BANK');
    if (!order) return null;
    const session = state.sessions.find(item => item.tokenHash === sessionHash && Date.parse(item.expiresAt) > Date.now());
    const user = session && state.customers.find(item => item.id === session.userId && item.active !== false);
    return { order, user };
}

function pendingBankOrders(bank, accountNo, waiting, review) {
    return readStore().orders.filter(order => order.paymentMethod === 'BANK' && order.status !== 'Đã hủy'
        && order.payment?.method === 'BANK' && order.payment.bank === bank && order.payment.accountNo === accountNo
        && [waiting, review].includes(order.payment.status) && !order.payment.sepayTransactionId).map(order => order.id);
}

module.exports = { readStore, writeStore, updateStore, readBankPaymentStatus, pendingBankOrders };


