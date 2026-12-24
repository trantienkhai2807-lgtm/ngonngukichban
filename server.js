const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');

const PORT = process.env.PORT || 3000;

function createApp() {
    const app = express();
    const apiRouter = require('./backend/api');
    app.disable('x-powered-by');
    const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);
    if (!Number.isInteger(trustProxyHops) || trustProxyHops < 0 || trustProxyHops > 5) {
        throw new Error('TRUST_PROXY_HOPS phải là số nguyên từ 0 đến 5.');
    }
    if (trustProxyHops > 0) app.set('trust proxy', trustProxyHops);
    if (process.env.NODE_ENV === 'production') {
        let publicOrigin;
        try { publicOrigin = new URL(process.env.PUBLIC_ORIGIN || ''); } catch (_) { throw new Error('Production yêu cầu PUBLIC_ORIGIN là tên miền HTTPS hợp lệ.'); }
        if (publicOrigin.protocol !== 'https:' || publicOrigin.origin !== process.env.PUBLIC_ORIGIN || publicOrigin.pathname !== '/') {
            throw new Error('Production yêu cầu PUBLIC_ORIGIN dạng https://ten-mien, không có đường dẫn.');
        }
    }
    app.set('view engine', 'ejs');
    app.set('views', path.join(__dirname, 'views'));
    app.use((req, res, next) => {
        res.set({
            'X-Content-Type-Options': 'nosniff',
            'X-Frame-Options': 'DENY',
            'Referrer-Policy': 'strict-origin-when-cross-origin',
            'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
            'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' https: data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'"
        });
        if (req.path.startsWith('/api')) res.set('Cache-Control', 'no-store');
        if (process.env.NODE_ENV === 'production') res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        next();
    });
    app.use(express.static(path.join(__dirname, 'public')));
    app.use(express.json({ limit: '100kb' }));
    app.use((req, res, next) => {
        if (req.body == null) req.body = {};
        next();
    });
    app.use('/api', apiRouter);
    app.use('/api', (error, req, res, next) => {
        if (res.headersSent) return next(error);
        console.error(`SportStore API unavailable (${String(error?.code || 'API_ERROR').slice(0, 40)})`);
        return res.status(503).json({ error: 'Dịch vụ dữ liệu đang tạm thời không khả dụng. Vui lòng thử lại sau.' });
    });

    app.get('/health', (req, res) => res.json({ status: 'ok' }));
    app.get('/ready', async (req, res) => {
        try {
            await require('./backend/db').checkSchema();
            return res.json({ status: 'ready', checks: { database: 'ok' } });
        } catch (_) {
            return res.status(503).json({ status: 'not_ready', checks: { database: 'unavailable' } });
        }
    });

    function requirePortalRole(roles) {
        return async (req, res, next) => {
            try {
                const user = await apiRouter.resolveUser(req);
                if (!user) return res.redirect('/login');
                if (!roles.includes(user.role)) {
                    return res.redirect(user.role === 'admin' ? '/admin/reports' : user.role === 'staff' ? '/staff/orders' : '/products');
                }
                return next();
            } catch (error) {
                return next(error);
            }
        };
    }

// ================= ROUTE KHÁCH HÀNG =================
app.get('/', (req, res) => res.render('customer/home'));
app.get('/products', (req, res) => res.render('customer/products'));
app.get('/products/:id', (req, res) => res.render('customer/detail'));
app.get('/cart', (req, res) => res.render('customer/cart'));
app.get('/my-orders', (req, res) => res.render('customer/orders'));
app.get('/order-detail', (req, res) => res.render('customer/order-detail'));
app.get('/returns', (req, res) => res.render('customer/returns'));
app.get('/checkout', (req, res) => res.render('customer/checkout'));
app.get('/order-success', (req, res) => res.render('customer/payment', { step: 'cod' }));
app.get('/payment', (req, res) => res.render('customer/payment', { step: 'payment' }));
app.get('/payment-result', (req, res) => res.render('customer/payment', { step: 'result' }));
app.get('/wishlist', (req, res) => res.render('customer/wishlist'));
app.get('/profile', (req, res) => res.render('customer/profile'));
app.get('/login', (req, res) => res.render('customer/login'));
app.get('/register', (req, res) => res.render('customer/register'));
app.get('/account-recovery', (req, res) => res.render('customer/account-recovery'));
app.get('/verify-email', (req, res) => res.render('customer/email-action', { mode: 'verify' }));
app.get('/password-reset', (req, res) => res.render('customer/email-action', { mode: 'reset' }));
app.get('/terms', (req, res) => res.render('customer/info-page', {
    title: 'Điều khoản mua hàng', eyebrow: 'MUA SẮM MINH BẠCH',
    intro: 'Thông tin dưới đây mô tả cách SportStore tiếp nhận và xử lý đơn hàng. Chủ cửa hàng cần rà soát và điền chính sách cuối cùng trước khi mở bán.',
    sections: [
        { title: 'Đặt hàng và xác nhận', paragraphs: ['Đơn hàng được ghi nhận sau khi khách gửi thông tin đặt hàng. SportStore sẽ kiểm tra tình trạng sản phẩm, thông tin liên hệ và xác nhận đơn trước khi giao.', 'Giá trị đơn hiển thị là tiền hàng và ưu đãi tại thời điểm đặt. Mọi khoản phí phát sinh (nếu có) cần được thông báo và khách đồng ý trước khi giao.'] },
        { title: 'Giá và khuyến mãi', paragraphs: ['Giá hiển thị bằng đồng Việt Nam. Chương trình khuyến mãi áp dụng theo điều kiện, thời hạn và nhóm sản phẩm được ghi trên trang.', 'Nếu phát hiện lỗi giá hoặc dữ liệu chương trình, SportStore sẽ liên hệ khách để thống nhất cách xử lý trước khi tiếp tục đơn.'] },
        { title: 'Thanh toán', paragraphs: ['Bạn có thể thanh toán khi nhận hàng hoặc chuyển khoản bằng VietQR. Hãy giữ nguyên số tiền và nội dung chuyển khoản để cửa hàng xác định đúng đơn. SportStore xác nhận thanh toán khi nhận đủ tiền. Nếu trạng thái chưa cập nhật, vui lòng liên hệ cửa hàng trước khi chuyển lại.'] },
        { title: 'Liên hệ và cập nhật', paragraphs: ['Nếu cần sửa hoặc hủy đơn, khách vui lòng liên hệ SportStore sớm và cung cấp mã đơn. Điều khoản này cần được chủ cửa hàng bổ sung thông tin pháp nhân và rà soát trước khi sử dụng chính thức.'] }
    ]
}));
app.get('/privacy', (req, res) => res.render('customer/info-page', {
    title: 'Chính sách quyền riêng tư', eyebrow: 'BẢO VỆ THÔNG TIN',
    intro: 'SportStore sử dụng thông tin cần thiết để xử lý đơn hàng và hỗ trợ khách. Chủ cửa hàng cần xác nhận đầu mối liên hệ và thời hạn lưu trữ trước khi mở bán.',
    sections: [
        { title: 'Thông tin được thu thập', paragraphs: ['Thông tin tài khoản gồm họ tên, email và số điện thoại. Khi đặt hàng, website lưu thông tin người nhận, địa chỉ giao hàng, sản phẩm và trạng thái đơn.', 'Dữ liệu sự kiện sử dụng website được tổng hợp để cải thiện cửa hàng; báo cáo quản trị không hiển thị tên, email, số điện thoại hay địa chỉ khách hàng.'] },
        { title: 'Mục đích sử dụng', paragraphs: ['Thông tin được dùng để đăng nhập, xử lý thanh toán và giao hàng, chăm sóc khách hàng, giải quyết yêu cầu đổi trả và bảo vệ hoạt động của cửa hàng.', 'Website không lưu số thẻ ngân hàng. Với chuyển khoản VietQR, khách giao dịch trực tiếp trong ứng dụng ngân hàng của mình.'] },
        { title: 'Truy cập và bảo vệ dữ liệu', paragraphs: ['Chỉ nhân sự có quyền phù hợp mới được truy cập dữ liệu cần thiết cho công việc. SportStore áp dụng kiểm soát đăng nhập và sao lưu dữ liệu.', 'Khách có thể liên hệ SportStore để yêu cầu cập nhật thông tin tài khoản hoặc hỏi về dữ liệu của mình. Yêu cầu được xử lý theo nghĩa vụ lưu trữ đơn hàng hiện hành.'] },
        { title: 'Liên hệ về quyền riêng tư', paragraphs: ['Dùng trang Liên hệ để gửi yêu cầu về dữ liệu cá nhân. Trước khi mở bán, chủ cửa hàng cần điền email/điện thoại hỗ trợ và rà soát chính sách này theo cách vận hành thực tế.'] }
    ]
}));
app.get('/shipping-returns', (req, res) => res.render('customer/info-page', {
    title: 'Giao hàng và đổi trả', eyebrow: 'HỖ TRỢ SAU MUA HÀNG',
    intro: 'Trang này công bố quy trình hiện tại. Thời gian, phí giao và điều kiện đổi trả cần được cửa hàng xác nhận trước khi nhận đơn thật.',
    sections: [
        { title: 'Giao hàng', paragraphs: ['Website hiện chưa kết nối hãng vận chuyển. Nhân viên sẽ xác nhận phí giao, khu vực phục vụ và thời gian dự kiến với khách trước khi gửi hàng.', 'Thông báo miễn phí giao hàng trên website chỉ áp dụng theo điều kiện được cửa hàng công bố tại thời điểm đặt. Vui lòng chờ nhân viên xác nhận phí giao nếu giỏ hàng chưa thể hiện khoản phí.'] },
        { title: 'Kiểm tra khi nhận hàng', paragraphs: ['Khách nên kiểm tra tình trạng bao bì và sản phẩm khi nhận. Nếu sản phẩm bị thiếu, sai mẫu hoặc hư hỏng, hãy liên hệ cửa hàng và giữ lại hình ảnh để được hỗ trợ.'] },
        { title: 'Yêu cầu đổi trả', paragraphs: ['Khách có thể gửi yêu cầu đổi trả cho đơn đã giao qua trang Đổi trả. Nhân viên sẽ kiểm tra điều kiện, tình trạng sản phẩm và phản hồi phương án xử lý.', 'Thời hạn, các trường hợp được đổi trả, chi phí vận chuyển đổi trả và cách hoàn tiền phải được chủ cửa hàng chốt rõ trước khi công bố chính thức.'] },
        { title: 'Theo dõi yêu cầu', paragraphs: ['Khách đăng nhập để xem trạng thái yêu cầu đổi trả. Khi có mã vận đơn, nhân viên có thể cập nhật thủ công cho khách trong thời gian chưa kết nối hãng vận chuyển.'] }
    ]
}));
app.get('/contact', (req, res) => res.render('customer/info-page', {
    title: 'Liên hệ SportStore', eyebrow: 'CHÚNG TÔI SẴN SÀNG HỖ TRỢ',
    intro: 'Liên hệ cửa hàng về sản phẩm, đơn hàng, thanh toán hoặc đổi trả.',
    sections: [{ title: 'Kênh hỗ trợ', paragraphs: ['Thời gian phản hồi có thể thay đổi ngoài giờ làm việc. Vui lòng cung cấp mã đơn khi cần hỗ trợ đơn hàng.'] }],
    contact: {
        email: process.env.STORE_SUPPORT_EMAIL || '',
        phone: process.env.STORE_SUPPORT_PHONE || '',
        address: process.env.STORE_ADDRESS || '',
        hours: process.env.STORE_SUPPORT_HOURS || ''
    }
}));

// ================= ROUTE NHÂN VIÊN =================
app.get('/staff/orders', requirePortalRole(['staff', 'admin']), (req, res) => res.render('staff/orders'));
app.get('/staff/order-detail', requirePortalRole(['staff', 'admin']), (req, res) => res.render('staff/order-detail', { role: 'staff', active: 'orders' }));
app.get('/staff/product-lookup', requirePortalRole(['staff', 'admin']), (req, res) => res.render('staff/product-lookup', { role: 'staff', active: 'lookup' }));
app.get('/staff/products', requirePortalRole(['staff', 'admin']), (req, res) => res.render('staff/products', { role: 'staff', active: 'products' }));
app.get('/staff/support', requirePortalRole(['staff', 'admin']), (req, res) => res.render('staff/support', { role: 'staff', active: 'support' }));
app.get('/staff/returns', requirePortalRole(['staff', 'admin']), (req, res) => res.render('staff/returns', { role: 'staff', active: 'returns' }));

// ================= ROUTE ADMIN ======================
app.get('/admin', requirePortalRole(['admin']), (req, res) => res.redirect('/admin/reports'));
app.get('/admin/dashboard', requirePortalRole(['admin']), (req, res) => res.redirect('/admin/reports'));
app.get('/admin/products', requirePortalRole(['admin']), (req, res) => res.render('admin/products'));
app.get('/admin/reports', requirePortalRole(['admin']), (req, res) => res.render('admin/reports', { role: 'admin', active: 'reports' }));
app.get('/admin/categories', requirePortalRole(['admin']), (req, res) => res.render('admin/categories', { role: 'admin', active: 'categories' }));
app.get('/admin/promotions', requirePortalRole(['admin']), (req, res) => res.render('admin/promotions', { role: 'admin', active: 'promotions' }));
app.get('/admin/orders', requirePortalRole(['admin']), (req, res) => res.render('admin/orders', { role: 'admin', active: 'orders' }));
app.get('/admin/order-detail', requirePortalRole(['admin']), (req, res) => res.render('admin/order-detail', { role: 'admin', active: 'orders' }));
app.get('/admin/users', requirePortalRole(['admin']), (req, res) => res.render('admin/users', { role: 'admin', active: 'users' }));
app.get('/admin/security', requirePortalRole(['admin']), (req, res) => res.render('admin/security', { role: 'admin', active: 'security' }));

    return app;
}

const app = createApp();
if (require.main === module) {
    const { closePool } = require('./backend/db');
    let stopReconciliation;
    const server = app.listen(PORT, () => {
        console.log(`Server dang chay tai: http://localhost:${PORT}`);
        stopReconciliation = require('./backend/sepay').start();
    });
    let closing = false;
    const shutdown = () => {
        if (closing) return;
        closing = true;
        stopReconciliation?.();
        server.close(async () => {
            try { await closePool(); }
            finally { process.exit(0); }
        });
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
}

module.exports = { app, createApp };
