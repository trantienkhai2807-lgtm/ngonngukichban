const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { after, before, test } = require('node:test');

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sportstore-tests-'));
const storePath = path.join(tempRoot, 'store.json');
const password = 'TestPassword!23';
const salt = crypto.randomBytes(16).toString('hex');
const passwordHash = crypto.scryptSync(password, salt, 64).toString('hex');
const account = (id, name, email, role) => ({
    id, name, email, phone: '0901234567', role, active: true,
    passwordSalt: salt, passwordHash, createdAt: new Date().toISOString(), emailVerifiedAt: new Date().toISOString()
});

fs.writeFileSync(storePath, JSON.stringify({
    products: [{
        id: 1, name: 'Áo tập gym', category: 'Quần áo thể thao', sport: 'Gym & Fitness', brand: 'Test',
        price: 250000, salePrice: 0, stock: 10, sizes: ['M'], colors: ['Đen', 'Xanh navy'], image: '/images/test.jpg', active: true
    }],
    promotions: [], banners: [], orders: [], returns: [], supportTickets: [], sessions: [],
    users: [account('CUS-OLD', 'Khách thử', 'customer@example.test', 'customer'), account('STAFF-1', 'Nhân viên thử', 'staff@example.test', 'staff'), account('ADMIN-1', 'Quản lý thử', 'admin@example.test', 'admin')]
}, null, 2));

process.env.SPORTSTORE_DATA_FILE = storePath;
process.env.NODE_ENV = 'test';
const { createApp } = require('../server');
const app = createApp();
let server;
let baseUrl = '';
let primaryCustomerCookie = '';

before(async () => {
    await new Promise((resolve, reject) => {
        server = app.listen(0, '127.0.0.1', resolve);
        server.once('error', reject);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

async function send(url, options = {}) {
    return fetch(`${baseUrl}${url}`, { ...options, headers: { 'sec-fetch-site': 'same-origin', ...(options.headers || {}) } });
}

async function login(email, rememberMe = false) {
    const response = await send('/api/auth/login', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password, rememberMe })
    });
    const body = await response.json();
    return { response, body, cookie: response.headers.get('set-cookie')?.split(';')[0] || '' };
}

after(async () => {
    if (server?.listening) await new Promise(resolve => server.close(resolve));
    const resolvedRoot = path.resolve(tempRoot);
    if (resolvedRoot.startsWith(path.resolve(os.tmpdir()) + path.sep) && path.basename(resolvedRoot).startsWith('sportstore-tests-')) {
        fs.rmSync(resolvedRoot, { recursive: true, force: true });
    }
    delete process.env.SPORTSTORE_DATA_FILE;
});

test('customer migration, role guards, catalog writes, checkout and returns', async () => {
    const homePage = await send('/');
    assert.equal(homePage.status, 200);
    const homeHtml = await homePage.text();
    assert.equal((homeHtml.match(/class="home-category-card category-[a-z]+"/g) || []).length, 4);
    assert.equal((homeHtml.match(/data-fallback="\/images\/products\/product-\d{3}\.svg"/g) || []).length, 4);
    assert.equal((homeHtml.match(/data-hero-slide/g) || []).length, 3);
    assert.doesNotMatch(homeHtml, /class="hero-campaign-stamp"/);
    assert.doesNotMatch(homeHtml, /data-hero-prev|data-hero-next|hero-carousel-arrow/);
    assert.doesNotMatch(homeHtml, /data-hero-toggle|hero-play-toggle/);
    assert.match(homeHtml, /data-hero-progress/);
    assert.match(homeHtml, /id="homeBestSellers"/);
    assert.match(homeHtml, /id="homeNewArrivals"/);
    assert.match(homeHtml, /id="homeBrandRail"/);
    assert.match(homeHtml, /name="q"/);
    assert.match(homeHtml, /id="sendChatMessage"/);
    assert.match(homeHtml, /href="\/returns">Đổi trả sản phẩm/);
    const productPage = await send('/products');
    assert.equal(productPage.status, 200);
    const productHtml = await productPage.text();
    assert.match(productHtml, /id="categoryQuickNav"/);
    assert.match(productHtml, /id="mobileFilterToggle"/);
    assert.match(productHtml, /id="productFilters"/);
    assert.match(productHtml, /id="productPagination"/);
    for (const route of ['/cart', '/checkout', '/order-success', '/my-orders', '/order-detail', '/returns', '/wishlist', '/profile', '/login', '/register', '/account-recovery', '/verify-email', '/password-reset', '/terms', '/privacy', '/shipping-returns', '/contact']) {
        const page = await send(route);
        assert.equal(page.status, 200, `${route} should render successfully`);
    }
    const contactPage = await send('/contact');
    assert.match(await contactPage.text(), /Email hỗ trợ/);
    const privacyPage = await send('/privacy');
    assert.match(await privacyPage.text(), /Chính sách quyền riêng tư/);
    const storefrontSource = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'storefront.js'), 'utf8');
    const carouselSource = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'banner-carousel.js'), 'utf8');
    const profileSource = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'customer-profile.js'), 'utf8');
    const customerOrdersSource = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'customer-orders.js'), 'utf8');
    const customerOrderDetailSource = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'customer-order-detail.js'), 'utf8');
    const cartSource = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'cart.js'), 'utf8');
    const stylesheet = fs.readFileSync(path.join(__dirname, '..', 'public', 'css', 'style.css'), 'utf8');
    assert.match(carouselSource, /setInterval\(\(\) => showSlide\(activeIndex \+ 1\), 5600\)/);
    assert.match(carouselSource, /replayAnimation\(content, 'is-animating'\)/);
    assert.match(carouselSource, /function animateTitle\(titleText\)/);
    assert.match(carouselSource, /hero-title-word/);
    assert.doesNotMatch(carouselSource, /data-hero-toggle|updateToggle|mouseenter|focusin/);
    assert.match(stylesheet, /@keyframes hero-photo-shift/);
    assert.match(stylesheet, /@keyframes hero-copy-enter/);
    assert.match(stylesheet, /@keyframes hero-title-word-enter/);
    assert.match(stylesheet, /@keyframes hero-progress-fill/);
    const cardBuilder = storefrontSource.slice(storefrontSource.indexOf('function createProductCard'), storefrontSource.indexOf('function getWishlistIds'));
    assert.doesNotMatch(cardBuilder, /product-actions|wishlist-toggle|addToCart/);
    assert.match(cardBuilder, /product-view-hint/);
    assert.match(profileSource, /SportApi\.updateMyProfile/);
    assert.doesNotMatch(profileSource, /sportstoreProfiles|sportstoreUsers|localStorage\.setItem/);
    assert.match(customerOrdersSource, /SportApi\.request\('\/my\/orders'\)/);
    assert.doesNotMatch(customerOrdersSource, /localStorage/);
    assert.match(customerOrderDetailSource, /SportApi\.request\(`\/my\/orders\//);
    assert.doesNotMatch(customerOrderDetailSource, /localStorage/);
    assert.doesNotMatch(cartSource, /sportstoreProfiles|sportstoreOrders/);

    const guestAdminPage = await send('/admin/reports', { redirect: 'manual' });
    assert.equal(guestAdminPage.status, 302);
    assert.equal(guestAdminPage.headers.get('location'), '/login');
    assert.equal(guestAdminPage.headers.get('x-frame-options'), 'DENY');
    assert.match(guestAdminPage.headers.get('content-security-policy'), /frame-ancestors 'none'/);
    assert.match(guestAdminPage.headers.get('content-security-policy'), /script-src 'self'/);
    assert.doesNotMatch(guestAdminPage.headers.get('content-security-policy'), /script-src[^;]*unsafe-inline/);

    const guestStaffApi = await send('/api/staff/orders');
    assert.equal(guestStaffApi.status, 401);

    const crossOriginWrite = await send('/api/auth/logout', {
        method: 'POST', headers: { origin: 'https://attacker.example', 'content-type': 'application/json' },
        body: JSON.stringify({})
    });
    assert.equal(crossOriginWrite.status, 403);
    const crossSiteWrite = await send('/api/auth/logout', {
        method: 'POST', headers: { 'sec-fetch-site': 'cross-site', 'content-type': 'application/json' },
        body: JSON.stringify({})
    });
    assert.equal(crossSiteWrite.status, 403);

    const customerLogin = await login('customer@example.test');
    primaryCustomerCookie = customerLogin.cookie;
    assert.equal(customerLogin.response.status, 200);
    assert.equal(customerLogin.body.user.role, 'customer');
    assert.equal('token' in customerLogin.body, false);
    assert.match(customerLogin.response.headers.get('set-cookie'), /HttpOnly/);
    assert.match(customerLogin.response.headers.get('set-cookie'), /SameSite=Lax/);
    assert.ok(customerLogin.cookie);

    const migrated = JSON.parse(fs.readFileSync(storePath, 'utf8'));
    assert.equal(migrated.customers.length, 1);
    assert.equal(migrated.customers[0].id, 'CUS-OLD');
    assert.equal(migrated.users.some(user => user.role === 'customer'), false);
    assert.equal(migrated.products[0].unit, 'Cái');
    assert.equal(typeof migrated.products[0].createdAt, 'string');
    assert.equal(typeof migrated.products[0].updatedAt, 'string');
    assert.ok(Array.isArray(migrated.categories));
    assert.equal(migrated.categories[0].name, 'Quần áo thể thao');

    const customerStaffPage = await send('/staff/orders', {
        redirect: 'manual', headers: { cookie: customerLogin.cookie }
    });
    assert.equal(customerStaffPage.status, 302);
    assert.equal(customerStaffPage.headers.get('location'), '/products');

    const products = await send('/api/products');
    assert.equal(products.status, 200);
    assert.equal((await products.json()).products[0].name, 'Áo tập gym');

    const adminLogin = await login('admin@example.test', true);
    assert.equal(adminLogin.response.status, 200);
    assert.match(adminLogin.response.headers.get('set-cookie'), /Max-Age=2592000/);
    const adminCookie = adminLogin.cookie;

    const adminPage = await send('/admin/reports', { headers: { cookie: adminCookie } });
    assert.equal(adminPage.status, 200);
    const adminReportHtml = await adminPage.text();
    assert.match(adminReportHtml, /id="commerceInsights"|Phân tích giỏ hàng &amp; khách hàng/);
    const orderHistoryPage = await send('/my-orders', { headers: { cookie: customerLogin.cookie } });
    assert.equal(orderHistoryPage.status, 200);
    assert.match(await orderHistoryPage.text(), /customer-orders\.js/);
    const orderDetailPage = await send('/order-detail', { headers: { cookie: customerLogin.cookie } });
    assert.equal(orderDetailPage.status, 200);
    assert.match(await orderDetailPage.text(), /customer-order-detail\.js/);
    const profilePage = await send('/profile', { headers: { cookie: customerLogin.cookie } });
    assert.equal(profilePage.status, 200);
    assert.match(await profilePage.text(), /customer-profile\.js/);
    const adminProductPage = await send('/admin/products', { headers: { cookie: adminCookie } });
    assert.equal(adminProductPage.status, 200);
    const adminProductHtml = await adminProductPage.text();
    for (const productFeature of ['productSearch', 'productsPerPage', 'productDetailDialog', 'stockDialog', 'stockForm', 'productImportFile', 'selectVisibleProducts', 'copySelectedProducts', 'exportCsv', 'exportJson', 'exportXml']) {
        assert.match(adminProductHtml, new RegExp(`id="${productFeature}"`));
    }
    assert.match(adminProductHtml, /name="colors"/);
    const adminCategoryPage = await send('/admin/categories', { headers: { cookie: adminCookie } });
    assert.equal(adminCategoryPage.status, 200);
    const adminCategoryHtml = await adminCategoryPage.text();
    assert.match(adminCategoryHtml, /src="\/js\/api-client\.js"/);
    assert.match(adminCategoryHtml, /id="categoryRows"/);
    const adminPromotionPage = await send('/admin/promotions', { headers: { cookie: adminCookie } });
    assert.equal(adminPromotionPage.status, 200);
    const adminPromotionHtml = await adminPromotionPage.text();
    for (const feature of ['promotionForm', 'promotionCategory', 'promotionProduct', 'promotionRows', 'cancelPromotionEdit']) {
        assert.match(adminPromotionHtml, new RegExp(`id="${feature}"`));
    }
    for (const route of ['/admin/orders', '/admin/order-detail', '/admin/users']) {
        const page = await send(route, { headers: { cookie: adminCookie } });
        assert.equal(page.status, 200, `${route} should render successfully`);
    }
    const securityPage = await send('/admin/security', { headers: { cookie: adminCookie } });
    assert.equal(securityPage.status, 200);
    assert.match(await securityPage.text(), /id="beginMfaSetup"/);
    const accountsResponse = await send('/api/staff/users', { headers: { cookie: adminCookie } });
    assert.equal(accountsResponse.status, 200);
    const accounts = (await accountsResponse.json()).users;
    assert.deepEqual(accounts.map(user => user.role).sort(), ['admin', 'customer', 'staff']);
    assert.equal(accounts.some(user => 'passwordHash' in user), false);

    const categoryCreate = await send('/api/staff/categories', {
        method: 'POST', headers: { cookie: adminCookie, 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Phụ kiện kiểm thử' })
    });
    assert.equal(categoryCreate.status, 201);
    const category = (await categoryCreate.json()).category;
    const categoryRename = await send(`/api/staff/categories/${category.id}`, {
        method: 'PATCH', headers: { cookie: adminCookie, 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Phụ kiện thể thao' })
    });
    assert.equal(categoryRename.status, 200);
    assert.equal((await categoryRename.json()).category.name, 'Phụ kiện thể thao');
    const categoryDelete = await send(`/api/staff/categories/${category.id}`, {
        method: 'DELETE', headers: { cookie: adminCookie }
    });
    assert.equal(categoryDelete.status, 200);

    const promotionCreate = await send('/api/staff/promotions', {
        method: 'POST', headers: { cookie: adminCookie, 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Giảm giá quần áo', code: 'GROUP15', discount: 15, type: 'Voucher', category: 'Quần áo thể thao', limit: 10 })
    });
    assert.equal(promotionCreate.status, 201);
    const createdPromotion = (await promotionCreate.json()).promotion;
    assert.equal(createdPromotion.category, 'Quần áo thể thao');
    assert.equal(createdPromotion.used, 0);

    const duplicatePromotion = await send('/api/staff/promotions', {
        method: 'POST', headers: { cookie: adminCookie, 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Mã bị trùng', code: 'GROUP15', discount: 10, type: 'Voucher' })
    });
    assert.equal(duplicatePromotion.status, 400);

    const invalidFlashSale = await send('/api/staff/promotions', {
        method: 'POST', headers: { cookie: adminCookie, 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Flash sale chưa chọn nhóm', code: 'FLASHNO', discount: 20, type: 'Flash Sale' })
    });
    assert.equal(invalidFlashSale.status, 400);

    const groupFlashStart = new Date(Date.now() - 60 * 1000).toISOString();
    const groupFlashEnd = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    const groupFlashSale = await send('/api/staff/promotions', {
        method: 'POST', headers: { cookie: adminCookie, 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Flash Sale nhóm quần áo', code: '', discount: 30, type: 'Flash Sale', category: 'Quần áo thể thao', startAt: groupFlashStart, endAt: groupFlashEnd })
    });
    const groupFlashBody = await groupFlashSale.json();
    assert.equal(groupFlashSale.status, 201, JSON.stringify(groupFlashBody));
    const groupFlash = groupFlashBody.promotion;
    const customerPromotions = await send('/api/promotions');
    assert.ok((await customerPromotions.json()).promotions.some(promotion => promotion.id === groupFlash.id));
    const discountedCatalog = await send('/api/products');
    assert.equal((await discountedCatalog.json()).products[0].currentPrice, 175000);

    const flashSaleWithoutCode = await send('/api/staff/promotions', {
        method: 'POST', headers: { cookie: adminCookie, 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Flash Sale theo sản phẩm', code: '', discount: 20, type: 'Flash Sale', productId: '1' })
    });
    assert.equal(flashSaleWithoutCode.status, 201);
    assert.equal((await flashSaleWithoutCode.json()).promotion.code, '');

    const promotionUpdate = await send(`/api/staff/promotions/${encodeURIComponent(createdPromotion.id)}`, {
        method: 'PATCH', headers: { cookie: adminCookie, 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Giảm giá quần áo tháng mới', discount: 20, active: false })
    });
    assert.equal(promotionUpdate.status, 200);
    const updatedPromotion = (await promotionUpdate.json()).promotion;
    assert.equal(updatedPromotion.code, 'GROUP15');
    assert.equal(updatedPromotion.discount, 20);
    assert.equal(updatedPromotion.active, false);

    const checkoutPayload = {
        customer: { name: 'Khách thử', phone: '0901234567', address: '12 Đường Kiểm Thử', email: 'customer@example.test' },
        paymentMethod: 'COD', idempotencyKey: 'checkout-repeat-test-0001',
        items: [{ productId: 1, quantity: 1, size: 'M', color: 'Xanh navy' }]
    };
    const orderResponse = await send('/api/orders', {
        method: 'POST', headers: { cookie: customerLogin.cookie, 'content-type': 'application/json' },
        body: JSON.stringify(checkoutPayload)
    });
    assert.equal(orderResponse.status, 201);
    const { order } = await orderResponse.json();
    assert.ok(order.createdAt);
    assert.equal(order.items[0].size, 'M');
    assert.equal(order.items[0].color, 'Xanh navy');
    assert.equal('idempotencyKey' in order, false);
    assert.equal('requestHash' in order, false);
    const receiptPath = '/api/orders/' + encodeURIComponent(order.id) + '/confirmation';
    const receiptResponse = await send(receiptPath, { headers: { cookie: customerLogin.cookie } });
    assert.equal(receiptResponse.status, 200);
    assert.deepEqual((await receiptResponse.json()).order, {
        id: order.id, total: order.total, status: order.status, canViewDetails: true
    });
    assert.equal((await send(receiptPath)).status, 404);
    assert.equal((await send(receiptPath, { headers: { cookie: adminCookie } })).status, 404);

    const replayResponse = await send('/api/orders', {
        method: 'POST', headers: { cookie: customerLogin.cookie, 'content-type': 'application/json' },
        body: JSON.stringify(checkoutPayload)
    });
    assert.equal(replayResponse.status, 200);
    assert.equal((await replayResponse.json()).order.id, order.id);
    const reusedKeyResponse = await send('/api/orders', {
        method: 'POST', headers: { cookie: customerLogin.cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ ...checkoutPayload, customer: { ...checkoutPayload.customer, address: 'Địa chỉ khác 20 đường thử' } })
    });
    assert.equal(reusedKeyResponse.status, 409);
    const productAfterReplay = await send('/api/staff/products', { headers: { cookie: adminCookie } });
    assert.equal((await productAfterReplay.json()).products.find(product => product.id === 1).stock, 9);

    const highlightsResponse = await send('/api/products/highlights');
    assert.equal(highlightsResponse.status, 200);
    const highlights = await highlightsResponse.json();
    assert.equal(highlights.bestSellers[0].id, 1);
    assert.equal(highlights.bestSellers[0].soldCount, 1);
    assert.equal(highlights.newArrivals[0].id, 1);

    for (const status of ['Đã xác nhận', 'Đang giao hàng', 'Đã hoàn tất']) {
        const update = await send(`/api/staff/orders/${encodeURIComponent(order.id)}`, {
            method: 'PATCH', headers: { cookie: adminCookie, 'content-type': 'application/json' },
            body: JSON.stringify({ status })
        });
        assert.equal(update.status, 200);
        if (status === 'Đã xác nhận') assert.ok((await update.json()).order.confirmedAt);
    }

    const reviewResponse = await send('/api/products/1/reviews', {
        method: 'POST', headers: { cookie: customerLogin.cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ rating: 5, comment: 'Bóng dùng tốt, đúng mô tả.' })
    });
    assert.equal(reviewResponse.status, 201);
    const { review } = await reviewResponse.json();
    assert.equal(review.rating, 5);
    assert.equal('userId' in review, false);
    const productReviews = await send('/api/products/1/reviews');
    assert.equal((await productReviews.json()).summary.count, 1);
    const guestReview = await send('/api/products/2/reviews', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ rating: 5, comment: 'Đánh giá thử.' })
    });
    assert.equal(guestReview.status, 401);

    const returnResponse = await send(`/api/my/orders/${encodeURIComponent(order.id)}/returns`, {
        method: 'POST', headers: { cookie: customerLogin.cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ productId: 1, quantity: 1, reason: 'Sản phẩm cần được đổi kích cỡ.' })
    });
    assert.equal(returnResponse.status, 201);
    assert.equal((await returnResponse.json()).request.status, 'Chờ xử lý');

    const stopSale = await send('/api/staff/products/1', {
        method: 'PATCH', headers: { cookie: adminCookie, 'content-type': 'application/json' },
        body: JSON.stringify({ active: false })
    });
    assert.equal(stopSale.status, 200);
    const customerCatalog = await send('/api/products');
    assert.equal((await customerCatalog.json()).products[0].active, false);

    const createdProductResponse = await send('/api/staff/products', {
        method: 'POST', headers: { cookie: adminCookie, 'content-type': 'application/json' },
        body: JSON.stringify({
            ProductName: 'Thảm tập yoga thử nghiệm', ProductType: 'Dụng cụ tập luyện',
            PathImage: '/images/test.jpg', Quantity: 4, Unit: 'Tấm', Price: 350000,
            Description: 'Bề mặt chống trượt.', Active: true, Colors: ['Xanh lá', 'Đen']
        })
    });
    assert.equal(createdProductResponse.status, 201);
    const createdProduct = (await createdProductResponse.json()).product;
    assert.equal(createdProduct.name, 'Thảm tập yoga thử nghiệm');
    assert.equal(createdProduct.unit, 'Tấm');
    assert.deepEqual(createdProduct.colors, ['Xanh lá', 'Đen']);
    assert.ok(createdProduct.createdAt);
    assert.ok(createdProduct.updatedAt);

    const importedResponse = await send('/api/staff/products/import', {
        method: 'POST', headers: { cookie: adminCookie, 'content-type': 'application/json' },
        body: JSON.stringify({ products: [{
            ProductName: 'Bóng chuyền nhập thử', ProductType: 'Dụng cụ tập luyện',
            PathImage: '/images/test.jpg', Quantity: 7, Unit: 'Quả', Price: 280000,
            Description: 'Kiểm thử nhập.', CreateDate: '2025-01-02', UpdateDate: '2025-01-03', Active: 'false'
        }] })
    });
    assert.equal(importedResponse.status, 201);
    const imported = (await importedResponse.json()).products[0];
    assert.equal(imported.unit, 'Quả');
    assert.equal(imported.active, false);
    assert.equal(imported.createdAt, new Date('2025-01-02').toISOString());

    const beforeInvalidImport = JSON.parse(fs.readFileSync(storePath, 'utf8')).products.length;
    const invalidImport = await send('/api/staff/products/import', {
        method: 'POST', headers: { cookie: adminCookie, 'content-type': 'application/json' },
        body: JSON.stringify({ products: [
            { ProductName: 'Hợp lệ', ProductType: 'Phụ kiện', Quantity: 1, Price: 1000 },
            { ProductName: '', ProductType: 'Phụ kiện', Quantity: 1, Price: 1000 }
        ] })
    });
    assert.equal(invalidImport.status, 400);
    assert.equal(JSON.parse(fs.readFileSync(storePath, 'utf8')).products.length, beforeInvalidImport);

    const copiedResponse = await send('/api/staff/products/bulk-copy', {
        method: 'POST', headers: { cookie: adminCookie, 'content-type': 'application/json' },
        body: JSON.stringify({ ids: ['1', String(createdProduct.id)] })
    });
    assert.equal(copiedResponse.status, 201);
    const copied = (await copiedResponse.json()).products;
    assert.equal(copied.length, 2);
    assert.ok(copied.every(product => product.stock === 0 && product.active === false && product.name.includes('(bản sao)')));

    const archivedResponse = await send('/api/staff/products/bulk-archive', {
        method: 'POST', headers: { cookie: adminCookie, 'content-type': 'application/json' },
        body: JSON.stringify({ ids: [String(imported.id)] })
    });
    assert.equal(archivedResponse.status, 200);
    assert.equal((await archivedResponse.json()).archived, 1);
    assert.equal(JSON.parse(fs.readFileSync(storePath, 'utf8')).products.find(product => product.id === imported.id).active, false);

    const registration = await send('/api/auth/register', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Khách mới', email: 'new@example.test', phone: '0912345678', password: 'AnotherPass!234' })
    });
    assert.equal(registration.status, 201);
    const afterRegistration = JSON.parse(fs.readFileSync(storePath, 'utf8'));
    assert.equal(afterRegistration.customers.some(user => user.email === 'new@example.test'), true);
});

test('account carts, saved addresses and commerce analytics are private and server-backed', async () => {
    const customer = await login('customer@example.test');
    const profilePage = await send('/profile', { headers: { cookie: customer.cookie } });
    assert.equal(profilePage.status, 200);
    assert.match(await profilePage.text(), /id="savedAddressForm"/);
    const profileUpdate = await send('/api/auth/me', {
        method: 'PATCH', headers: { cookie: customer.cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Khách hàng đã cập nhật', phone: '0912345678' })
    });
    assert.equal(profileUpdate.status, 200);
    assert.deepEqual((await profileUpdate.json()).user.name, 'Khách hàng đã cập nhật');
    const refreshedProfile = await send('/api/auth/me', { headers: { cookie: customer.cookie } });
    assert.deepEqual((await refreshedProfile.json()).user.phone, '0912345678');
    const invalidProfileUpdate = await send('/api/auth/me', {
        method: 'PATCH', headers: { cookie: customer.cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'A', phone: 'abc' })
    });
    assert.equal(invalidProfileUpdate.status, 400);
    const checkoutPage = await send('/checkout');
    assert.equal(checkoutPage.status, 200);
    assert.match(await checkoutPage.text(), /id="savedAddressSelect"/);
    const guestCart = await send('/api/my/cart');
    assert.equal(guestCart.status, 401);
    const guestAddresses = await send('/api/my/addresses');
    assert.equal(guestAddresses.status, 401);

    const cartWrite = await send('/api/my/cart', {
        method: 'PUT', headers: { cookie: customer.cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ items: [{ productId: 2, quantity: 2, size: 'G4', color: 'Đen' }] })
    });
    assert.equal(cartWrite.status, 200);
    assert.equal((await cartWrite.json()).items[0].quantity, 2);

    const merge = await send('/api/my/cart/merge', {
        method: 'POST', headers: { cookie: customer.cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ items: [{ productId: 2, quantity: 20, size: 'G4', color: 'Đen' }] })
    });
    assert.equal(merge.status, 200);
    const mergedCart = await merge.json();
    assert.equal(mergedCart.items[0].quantity, 4);
    assert.equal(mergedCart.adjusted, true);

    const overStock = await send('/api/my/cart', {
        method: 'PUT', headers: { cookie: customer.cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ items: [{ productId: 2, quantity: 5, size: 'G4', color: 'Đen' }] })
    });
    assert.equal(overStock.status, 409);

    const firstAddress = await send('/api/my/addresses', {
        method: 'POST', headers: { cookie: customer.cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Khách thử', phone: '0901234567', address: '12 Đường Thể Thao, Hà Nội', isDefault: true })
    });
    assert.equal(firstAddress.status, 201);
    const address = (await firstAddress.json()).address;
    assert.equal(address.isDefault, true);

    const secondRegistration = await send('/api/auth/register', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Khách thứ hai', email: 'second@example.test', phone: '0912345678', password })
    });
    assert.equal(secondRegistration.status, 201);
    const secondCustomer = await login('second@example.test');
    const isolatedCart = await send('/api/my/cart', { headers: { cookie: secondCustomer.cookie } });
    assert.deepEqual((await isolatedCart.json()).items, []);
    const isolatedAddresses = await send('/api/my/addresses', { headers: { cookie: secondCustomer.cookie } });
    assert.deepEqual((await isolatedAddresses.json()).addresses, []);
    const crossAccountEdit = await send(`/api/my/addresses/${encodeURIComponent(address.id)}`, {
        method: 'PATCH', headers: { cookie: secondCustomer.cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Thử truy cập chéo' })
    });
    assert.equal(crossAccountEdit.status, 404);

    const staff = await login('staff@example.test');
    for (const route of ['/staff/orders', '/staff/order-detail', '/staff/product-lookup', '/staff/products', '/staff/support', '/staff/returns']) {
        const page = await send(route, { headers: { cookie: staff.cookie } });
        assert.equal(page.status, 200, `${route} should render successfully`);
    }
    const customerAnalytics = await send('/api/admin/analytics/commerce', { headers: { cookie: customer.cookie } });
    assert.equal(customerAnalytics.status, 403);
    const staffAnalytics = await send('/api/admin/analytics/commerce', { headers: { cookie: staff.cookie } });
    assert.equal(staffAnalytics.status, 403);

    const sessionId = 'analysis-session-001';
    const cartEvent = await send('/api/analytics/events', {
        method: 'POST', headers: { cookie: customer.cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ type: 'cart_add', productId: 2, quantity: 1, sessionId })
    });
    assert.equal(cartEvent.status, 202);
    const orderResponse = await send('/api/orders', {
        method: 'POST', headers: { cookie: customer.cookie, 'content-type': 'application/json' },
        body: JSON.stringify({
            customer: { name: 'Khách thử', phone: '0901234567', address: '12 Đường Thể Thao, Hà Nội' },
            paymentMethod: 'COD', analyticsSessionId: sessionId,
            items: [{ productId: 2, quantity: 1, size: 'G4', color: 'Đen' }]
        })
    });
    assert.equal(orderResponse.status, 201);
    const clearedCart = await send('/api/my/cart', { headers: { cookie: customer.cookie } });
    assert.deepEqual((await clearedCart.json()).items, []);

    const admin = await login('admin@example.test');
    const analyticsResponse = await send('/api/admin/analytics/commerce?days=30', { headers: { cookie: admin.cookie } });
    assert.equal(analyticsResponse.status, 200);
    const analytics = await analyticsResponse.json();
    assert.equal(analytics.funnel.cartSessions, 1);
    assert.equal(analytics.funnel.convertedSessions, 1);
    assert.equal(analytics.funnel.conversionRate, 100);
    assert.ok(analytics.repeatPurchaseRate >= 0 && analytics.repeatPurchaseRate <= 100);
    assert.equal(analytics.topProducts.some(item => String(item.productId) === '2' && item.cartAdds === 1 && item.unitsSold === 1), true);
    assert.equal(JSON.stringify(analytics).includes('customer@example.test'), false);
    const storedEvents = JSON.parse(fs.readFileSync(storePath, 'utf8')).analyticsEvents;
    assert.equal(storedEvents.every(event => !('customerId' in event) && !('orderId' in event) && !('email' in event)), true);
});

test('the 90 seeded products use distinct product photos, color options and local fallbacks', () => {
    const { catalogImages, catalogImageFallbacks, additionalProducts } = require('../backend/catalog-products');
    const images = [
        catalogImages.soccer, catalogImages.badminton, catalogImages.gym, catalogImages.runningWear,
        catalogImages.running, catalogImages.soccerBoots, catalogImages.accessory, catalogImages.socks,
        ...additionalProducts.map(product => product.image)
    ];
    const products = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'store.json'), 'utf8')).products;
    const fallbacks = [
        catalogImageFallbacks.soccer, catalogImageFallbacks.badminton, catalogImageFallbacks.gym, catalogImageFallbacks.runningWear,
        catalogImageFallbacks.running, catalogImageFallbacks.soccerBoots, catalogImageFallbacks.accessory, catalogImageFallbacks.socks,
        ...additionalProducts.map(product => product.imageFallback)
    ];
    assert.equal(images.length, 90);
    assert.equal(new Set(images).size, 90);
    assert.equal(products.length, 90);
    assert.equal(products.every(product => Array.isArray(product.colors) && product.colors.length > 0), true);
    assert.equal(images.every(image => typeof image === 'string' && /^https?:\/\//.test(image)), true);
    assert.equal(fallbacks.length, 90);
    assert.equal(fallbacks.every(image => typeof image === 'string' && /^\/images\/products\/product-\d{3}\.svg$/.test(image)
        && fs.existsSync(path.join(__dirname, '..', 'public', image.slice(1)))), true);
});

test('storefront displays the server-computed category sale when the browser promotion cache is stale', () => {
    const values = new Map([
        ['sportstoreAdminProducts', JSON.stringify([{ id: 42, name: 'Giày chạy bộ', category: 'Giày thể thao', price: 1000000, salePrice: 0, currentPrice: 800000 }])],
        ['sportstoreCatalogVersion', '6'],
        ['sportstorePromotions', JSON.stringify([])]
    ]);
    const localStorage = {
        getItem(key) { return values.has(key) ? values.get(key) : null; },
        setItem(key, value) { values.set(key, String(value)); }
    };
    const window = {};
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'store-data.js'), 'utf8'), { window, localStorage });

    assert.equal(window.SportStore.getDiscountedPrice({ id: 42, price: 1000000, currentPrice: 800000 }), 800000);
});

test('production requires an HTTPS origin and marks session cookies Secure', async () => {
    const previousNodeEnv = process.env.NODE_ENV;
    const previousPublicOrigin = process.env.PUBLIC_ORIGIN;
    let productionServer;
    try {
        process.env.NODE_ENV = 'production';
        delete process.env.PUBLIC_ORIGIN;
        assert.throws(() => createApp(), /PUBLIC_ORIGIN/);

        process.env.PUBLIC_ORIGIN = 'https://sportstore.example.test';
        const productionApp = createApp();
        await new Promise((resolve, reject) => {
            productionServer = productionApp.listen(0, '127.0.0.1', resolve);
            productionServer.once('error', reject);
        });
        const response = await fetch(`http://127.0.0.1:${productionServer.address().port}/api/auth/login`, {
            method: 'POST',
            headers: { origin: 'https://sportstore.example.test', 'sec-fetch-site': 'same-origin', 'content-type': 'application/json' },
            body: JSON.stringify({ email: 'customer@example.test', password })
        });
        assert.equal(response.status, 200);
        assert.match(response.headers.get('set-cookie'), /; Secure(?:;|$)/);
        assert.equal(response.headers.get('strict-transport-security'), 'max-age=31536000; includeSubDomains');
    } finally {
        if (productionServer?.listening) await new Promise(resolve => productionServer.close(resolve));
        if (previousNodeEnv == null) delete process.env.NODE_ENV;
        else process.env.NODE_ENV = previousNodeEnv;
        if (previousPublicOrigin == null) delete process.env.PUBLIC_ORIGIN;
        else process.env.PUBLIC_ORIGIN = previousPublicOrigin;
    }
});

test('email verification and one-time password reset links work without exposing tokens', async () => {
    const previousVerificationSetting = process.env.EMAIL_VERIFICATION_REQUIRED;
    const previousTestEmails = process.env.SPORTSTORE_TEST_EMAILS;
    const previousPublicOrigin = process.env.PUBLIC_ORIGIN;
    const mailer = require('../backend/mailer');
    let emailServer;
    try {
        process.env.NODE_ENV = 'test';
        process.env.EMAIL_VERIFICATION_REQUIRED = 'true';
        process.env.SPORTSTORE_TEST_EMAILS = '1';
        await new Promise((resolve, reject) => {
            emailServer = app.listen(0, '::1', resolve);
            emailServer.once('error', reject);
        });
        const emailBaseUrl = `http://[::1]:${emailServer.address().port}`;
        process.env.PUBLIC_ORIGIN = emailBaseUrl;
        mailer.clearTestOutbox();

        const emailSend = (url, options = {}) => fetch(`${emailBaseUrl}${url}`, {
            ...options,
            headers: { 'sec-fetch-site': 'same-origin', ...(options.headers || {}) }
        });
        const registration = await emailSend('/api/auth/register', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ name: 'Khách xác minh', email: 'verify@example.test', phone: '0912345678', password: 'StartPass!234' })
        });
        assert.equal(registration.status, 201);
        const registrationBody = await registration.json();
        assert.equal(registrationBody.verificationRequired, true);
        assert.equal(registrationBody.emailSent, true);
        assert.equal('set-cookie' in Object.fromEntries(registration.headers), false);

        const blockedLogin = await emailSend('/api/auth/login', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ email: 'verify@example.test', password: 'StartPass!234' })
        });
        assert.equal(blockedLogin.status, 403);

        const verificationEmail = mailer.getTestOutbox().find(item => item.subject === 'Xác minh email SportStore');
        const verificationToken = verificationEmail?.text.match(/token=([a-f0-9]{64})/i)?.[1];
        assert.ok(verificationToken);
        const verification = await emailSend('/api/auth/email/verify', {
            method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: verificationToken })
        });
        assert.equal(verification.status, 200);
        const repeatedVerification = await emailSend('/api/auth/email/verify', {
            method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: verificationToken })
        });
        assert.equal(repeatedVerification.status, 400);

        const verifiedLogin = await emailSend('/api/auth/login', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ email: 'verify@example.test', password: 'StartPass!234' })
        });
        assert.equal(verifiedLogin.status, 200);
        const sessionCookie = verifiedLogin.headers.get('set-cookie').split(';')[0];

        const forgot = await emailSend('/api/auth/password/forgot', {
            method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'verify@example.test' })
        });
        assert.equal(forgot.status, 200);
        const resetEmail = mailer.getTestOutbox().find(item => item.subject === 'Đặt lại mật khẩu SportStore');
        const resetToken = resetEmail?.text.match(/token=([a-f0-9]{64})/i)?.[1];
        assert.ok(resetToken);
        const reset = await emailSend('/api/auth/password/reset', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ token: resetToken, password: 'ChangedPass!567' })
        });
        assert.equal(reset.status, 200);
        const revokedSession = await emailSend('/api/auth/me', { headers: { cookie: sessionCookie } });
        assert.equal(revokedSession.status, 401);
        const oldPasswordLogin = await emailSend('/api/auth/login', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ email: 'verify@example.test', password: 'StartPass!234' })
        });
        assert.equal(oldPasswordLogin.status, 401);
        const newPasswordLogin = await emailSend('/api/auth/login', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ email: 'verify@example.test', password: 'ChangedPass!567' })
        });
        assert.equal(newPasswordLogin.status, 200);
        const verifiedCookie = newPasswordLogin.headers.get('set-cookie').split(';')[0];
        const reusedReset = await emailSend('/api/auth/password/reset', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ token: resetToken, password: 'AnotherPass!234' })
        });
        assert.equal(reusedReset.status, 400);

        const currentStore = JSON.parse(fs.readFileSync(storePath, 'utf8'));
        const inStockProduct = currentStore.products.find(product => product.active !== false && product.stock > 0);
        assert.ok(inStockProduct);
        const orderResponse = await emailSend('/api/orders', {
            method: 'POST', headers: { cookie: verifiedCookie, 'content-type': 'application/json' },
            body: JSON.stringify({
                customer: { name: 'Khách xác minh', phone: '0912345678', address: '1 Đường kiểm thử' },
                items: [{ productId: inStockProduct.id, quantity: 1 }], paymentMethod: 'COD', idempotencyKey: 'verified-email-order-0001'
            })
        });
        assert.equal(orderResponse.status, 201);
        const createdOrder = (await orderResponse.json()).order;
        assert.ok(mailer.getTestOutbox().some(item => item.subject.includes(createdOrder.id)));

        const staffLogin = await emailSend('/api/auth/login', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ email: 'staff@example.test', password })
        });
        assert.equal(staffLogin.status, 200);
        const staffCookie = staffLogin.headers.get('set-cookie').split(';')[0];
        const statusUpdate = await emailSend(`/api/staff/orders/${encodeURIComponent(createdOrder.id)}`, {
            method: 'PATCH', headers: { cookie: staffCookie, 'content-type': 'application/json' },
            body: JSON.stringify({ status: 'Đã xác nhận' })
        });
        assert.equal(statusUpdate.status, 200);
        assert.ok(mailer.getTestOutbox().some(item => item.subject.includes('Đã xác nhận')));
    } finally {
        if (emailServer?.listening) await new Promise(resolve => emailServer.close(resolve));
        mailer.resetTransport();
        mailer.clearTestOutbox();
        if (previousVerificationSetting == null) delete process.env.EMAIL_VERIFICATION_REQUIRED;
        else process.env.EMAIL_VERIFICATION_REQUIRED = previousVerificationSetting;
        if (previousTestEmails == null) delete process.env.SPORTSTORE_TEST_EMAILS;
        else process.env.SPORTSTORE_TEST_EMAILS = previousTestEmails;
        if (previousPublicOrigin == null) delete process.env.PUBLIC_ORIGIN;
        else process.env.PUBLIC_ORIGIN = previousPublicOrigin;
    }
});

test('admin TOTP MFA encrypts its seed and consumes TOTP and recovery codes once', async () => {
    const previousMfaKey = process.env.MFA_ENCRYPTION_KEY;
    const originalDateNow = Date.now;
    let mfaServer;
    let simulatedNow = originalDateNow();
    try {
        process.env.NODE_ENV = 'test';
        process.env.MFA_ENCRYPTION_KEY = crypto.randomBytes(32).toString('base64');
        Date.now = () => simulatedNow;
        const mfaApp = createApp();
        mfaApp.set('trust proxy', true);
        await new Promise((resolve, reject) => {
            mfaServer = mfaApp.listen(0, '127.0.0.1', resolve);
            mfaServer.once('error', reject);
        });
        const mfaBaseUrl = `http://127.0.0.1:${mfaServer.address().port}`;
        let clientIp = 0;
        const mfaSend = (url, options = {}) => fetch(`${mfaBaseUrl}${url}`, {
            ...options,
            headers: { 'sec-fetch-site': 'same-origin', 'x-forwarded-for': `198.51.100.${++clientIp}`, ...(options.headers || {}) }
        });
        const adminLogin = await mfaSend('/api/auth/login', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ email: 'admin@example.test', password })
        });
        assert.equal(adminLogin.status, 200);
        const adminCookie = adminLogin.headers.get('set-cookie').split(';')[0];
        const headers = { cookie: adminCookie, 'content-type': 'application/json' };

        const setup = await mfaSend('/api/auth/mfa/setup', { method: 'POST', headers, body: JSON.stringify({}) });
        assert.equal(setup.status, 200);
        const { secret } = await setup.json();
        assert.ok(secret.length >= 32);
        const otp = require('otplib');
        const enrollmentStep = Math.floor(simulatedNow / 30000);
        const validEnrollmentCodes = [enrollmentStep, enrollmentStep - 1].map(step => otp.generateSync({ secret, epoch: step * 30 + 1 }));
        const wrongValue = Array.from({ length: 100 }, (_, index) => String(index).padStart(6, '0')).find(code => !validEnrollmentCodes.includes(code));
        const wrongCode = await mfaSend('/api/auth/mfa/enable', { method: 'POST', headers, body: JSON.stringify({ code: wrongValue }) });
        assert.equal(wrongCode.status, 400);

        const enrollmentCode = otp.generateSync({ secret, epoch: enrollmentStep * 30 + 1 });
        const enabled = await mfaSend('/api/auth/mfa/enable', { method: 'POST', headers, body: JSON.stringify({ code: enrollmentCode }) });
        assert.equal(enabled.status, 200);
        const { recoveryCodes } = await enabled.json();
        assert.equal(recoveryCodes.length, 10);
        const stateAfterEnable = JSON.parse(fs.readFileSync(storePath, 'utf8'));
        const adminAccount = stateAfterEnable.users.find(user => user.role === 'admin');
        assert.equal(adminAccount.mfaEnabled, true);
        assert.ok(adminAccount.mfaSecretEncrypted);
        assert.doesNotMatch(adminAccount.mfaSecretEncrypted, new RegExp(secret));
        assert.equal(adminAccount.mfaRecoveryCodeHashes.length, 10);
        assert.equal(adminAccount.mfaRecoveryCodeHashes.includes(recoveryCodes[0]), false);

        simulatedNow = (enrollmentStep + 1) * 30000 + 1000;
        const challenge = await mfaSend('/api/auth/login', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ email: 'admin@example.test', password })
        });
        assert.equal(challenge.status, 200);
        assert.equal((await challenge.json()).mfaRequired, true);

        const replayedTotp = await mfaSend('/api/auth/login', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ email: 'admin@example.test', password, totpCode: enrollmentCode })
        });
        assert.equal(replayedTotp.status, 401);

        const nextStep = Math.floor(simulatedNow / 30000);
        const validTotp = otp.generateSync({ secret, epoch: nextStep * 30 + 1 });
        const mfaLogin = await mfaSend('/api/auth/login', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ email: 'admin@example.test', password, totpCode: validTotp })
        });
        assert.equal(mfaLogin.status, 200);
        assert.match(mfaLogin.headers.get('set-cookie'), /HttpOnly/);

        const recoveryLogin = await mfaSend('/api/auth/login', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ email: 'admin@example.test', password, recoveryCode: recoveryCodes[0] })
        });
        assert.equal(recoveryLogin.status, 200);
        const reusedRecovery = await mfaSend('/api/auth/login', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ email: 'admin@example.test', password, recoveryCode: recoveryCodes[0] })
        });
        assert.equal(reusedRecovery.status, 401);

        const disabled = await mfaSend('/api/auth/mfa/disable', {
            method: 'POST', headers, body: JSON.stringify({ recoveryCode: recoveryCodes[1] })
        });
        assert.equal(disabled.status, 200);
        const status = await mfaSend('/api/auth/mfa/status', { headers: { cookie: adminCookie } });
        assert.equal((await status.json()).enabled, false);
    } finally {
        if (mfaServer?.listening) await new Promise(resolve => mfaServer.close(resolve));
        Date.now = originalDateNow;
        if (previousMfaKey == null) delete process.env.MFA_ENCRYPTION_KEY;
        else process.env.MFA_ENCRYPTION_KEY = previousMfaKey;
    }
});

test('hybrid product recommendations use a cold-start fallback and personalize from similar customers', async () => {
    const admin = await login('admin@example.test');
    const beforeDemoAnalyticsResponse = await send('/api/admin/analytics/commerce', { headers: { cookie: admin.cookie } });
    const beforeDemoAnalytics = await beforeDemoAnalyticsResponse.json();
    const beforeDemoHighlightsResponse = await send('/api/products/highlights');
    const beforeDemoHighlights = await beforeDemoHighlightsResponse.json();
    const state = JSON.parse(fs.readFileSync(storePath, 'utf8'));
    state.products.push(
        { id: 9001, name: 'Găng tay tập gym Pro', category: 'Phụ kiện', sport: 'Gym & Fitness', brand: 'FitTest', price: 220000, salePrice: 0, stock: 12, image: '/images/test.jpg', description: 'Găng tay hỗ trợ tập gym.', active: true },
        { id: 9002, name: 'Dây kháng lực tập gym', category: 'Dụng cụ tập luyện', sport: 'Gym & Fitness', brand: 'FitTest', price: 180000, salePrice: 0, stock: 20, image: '/images/test.jpg', description: 'Dây tập gym đa năng.', active: true }
    );
    state.customers.push({ id: 'DEMO-REC-CUS-PEER', name: 'Khách mô phỏng peer', email: 'hybrid-peer@demo.invalid', role: 'customer', active: false, addresses: [] });
    state.orders.push({
        id: 'DEMO-REC-ORD-PEER', customerId: 'DEMO-REC-CUS-PEER', customerEmail: 'hybrid-peer@demo.invalid', status: 'Đã hoàn tất', createdAt: new Date().toISOString(),
        items: [{ productId: 1, name: 'Áo tập gym', quantity: 1 }, { productId: 9002, name: 'Dây kháng lực tập gym', quantity: 1 }]
    });
    fs.writeFileSync(storePath, JSON.stringify(state, null, 2));

    const afterDemoAnalyticsResponse = await send('/api/admin/analytics/commerce', { headers: { cookie: admin.cookie } });
    const afterDemoAnalytics = await afterDemoAnalyticsResponse.json();
    assert.equal(afterDemoAnalytics.orders, beforeDemoAnalytics.orders);
    assert.equal(afterDemoAnalytics.revenue, beforeDemoAnalytics.revenue);
    assert.equal(afterDemoAnalytics.registeredCustomers, beforeDemoAnalytics.registeredCustomers);
    const afterDemoHighlightsResponse = await send('/api/products/highlights');
    assert.deepEqual((await afterDemoHighlightsResponse.json()).bestSellers, beforeDemoHighlights.bestSellers);

    const coldStartResponse = await send('/api/recommendations', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ limit: 4, customerId: 'CUS-OLD' })
    });
    assert.equal(coldStartResponse.status, 200);
    const coldStart = await coldStartResponse.json();
    assert.equal(coldStart.source, 'hybrid-cold-start');
    assert.equal(coldStart.method, 'hybrid-content-collaborative-popularity');
    assert.deepEqual(coldStart.weights, { content: 0.65, collaborative: 0, popularity: 0.35 });

    const personalizedResponse = await send('/api/recommendations', {
        method: 'POST', headers: { cookie: primaryCustomerCookie, 'content-type': 'application/json' }, body: JSON.stringify({ limit: 4 })
    });
    assert.equal(personalizedResponse.status, 200);
    const personalized = await personalizedResponse.json();
    assert.equal(personalized.source, 'hybrid-personalized');
    assert.equal(personalized.personalized, true);
    assert.deepEqual(personalized.weights, { content: 0.4, collaborative: 0.4, popularity: 0.2 });
    assert.equal(personalized.products[0].id, 9002);
    assert.match(personalized.products[0].reason, /khách có hành vi mua sắm tương tự/);
});
