(function () {
    async function request(path, options = {}, retry = true) {
        const headers = { ...(options.headers || {}) };
        if (options.body && !headers['content-type']) headers['content-type'] = 'application/json';
        if (options.customerToken) headers['x-customer-token'] = options.customerToken;
        const { staff, customerToken, ...fetchOptions } = options;
        const response = await fetch(`/api${path}`, { ...fetchOptions, credentials: 'same-origin', headers });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.error || `Yêu cầu thất bại (${response.status}).`);
        return payload;
    }

    const api = {
        request,
        getSession() {
            return JSON.parse(sessionStorage.getItem('sportstoreSession') || localStorage.getItem('sportstoreSession') || 'null');
        },
        async getMyProfile() { return request('/auth/me'); },
        async updateMyProfile(profile) { return request('/auth/me', { method: 'PATCH', body: JSON.stringify(profile) }); },
        async getProducts() { return request('/products'); },
        async getProductHighlights() { return request('/products/highlights'); },
        async getProductReviews(id) { return request(`/products/${encodeURIComponent(id)}/reviews`); },
        async createProductReview(id, review) { return request(`/products/${encodeURIComponent(id)}/reviews`, { method: 'POST', body: JSON.stringify(review) }); },
        async refreshCatalog() { await syncCatalog(); },
        async getRecommendations(preferences = {}) {
            return request('/recommendations', { method: 'POST', body: JSON.stringify(preferences) });
        },
        async askAssistant(message, history = []) {
            return request('/assistant', { method: 'POST', body: JSON.stringify({ message, history }) });
        },
        async createOrder(order) {
            return request('/orders', { method: 'POST', body: JSON.stringify(order) });
        },
        async getMyCart() { return request('/my/cart'); },
        async saveMyCart(items) { return request('/my/cart', { method: 'PUT', body: JSON.stringify({ items }) }); },
        async mergeMyCart(items) { return request('/my/cart/merge', { method: 'POST', body: JSON.stringify({ items }) }); },
        async getMyAddresses() { return request('/my/addresses'); },
        async createMyAddress(address) { return request('/my/addresses', { method: 'POST', body: JSON.stringify(address) }); },
        async updateMyAddress(id, address) { return request(`/my/addresses/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(address) }); },
        async deleteMyAddress(id) { return request(`/my/addresses/${encodeURIComponent(id)}`, { method: 'DELETE' }); },
        async trackCommerceEvent(event) { return request('/analytics/events', { method: 'POST', body: JSON.stringify(event), keepalive: true }); },
        async getCommerceAnalytics(days = 30) { return request(`/admin/analytics/commerce?days=${encodeURIComponent(days)}`); },
        async createSupportTicket(ticket) {
            return request('/support/tickets', { method: 'POST', body: JSON.stringify(ticket) });
        },
        async getSupportTicket(id, token) {
            return request(`/support/tickets/${encodeURIComponent(id)}`, { customerToken: token });
        },
        async sendSupportMessage(id, message, token, staff = false) {
            return request(`/support/tickets/${encodeURIComponent(id)}/messages`, {
                method: 'POST', staff, customerToken: staff ? '' : token,
                body: JSON.stringify({ message, customerToken: token })
            });
        },
        async getStaffTickets() { return request('/staff/support-tickets', { staff: true }); },
        async setSupportStatus(id, status) {
            return request(`/staff/support-tickets/${encodeURIComponent(id)}`, { method: 'PATCH', staff: true, body: JSON.stringify({ status }) });
        },
        async getStaffOrders() { return request('/staff/orders', { staff: true }); },
        async getStaffOrder(id) { return request(`/staff/orders/${encodeURIComponent(id)}`, { staff: true }); },
        async getMyReturns() { return request('/my/returns'); },
        async createReturn(orderId, requestData) { return request(`/my/orders/${encodeURIComponent(orderId)}/returns`, { method: 'POST', body: JSON.stringify(requestData) }); },
        async getStaffReturns() { return request('/staff/returns', { staff: true }); },
        async updateStaffReturn(id, status, staffNote = '') { return request(`/staff/returns/${encodeURIComponent(id)}`, { method: 'PATCH', staff: true, body: JSON.stringify({ status, staffNote }) }); },
        async getStaffUsers() { return request('/staff/users', { staff: true }); },
        async createStaffUser(user) { return request('/staff/users', { method: 'POST', staff: true, body: JSON.stringify(user) }); },
        async updateStaffUser(id, user) { return request(`/staff/users/${encodeURIComponent(id)}`, { method: 'PATCH', staff: true, body: JSON.stringify(user) }); },
        async deleteStaffUser(id) { return request(`/staff/users/${encodeURIComponent(id)}`, { method: 'DELETE', staff: true }); },
        async getStaffProducts() { return request('/staff/products', { staff: true }); },
        async getStaffCategories() { return request('/staff/categories', { staff: true }); },
        async createStaffCategory(category) { return request('/staff/categories', { method: 'POST', staff: true, body: JSON.stringify(category) }); },
        async updateStaffCategory(id, category) { return request('/staff/categories/' + encodeURIComponent(id), { method: 'PATCH', staff: true, body: JSON.stringify(category) }); },
        async deleteStaffCategory(id) { return request('/staff/categories/' + encodeURIComponent(id), { method: 'DELETE', staff: true }); },
        async createStaffProduct(product) { return request('/staff/products', { method: 'POST', staff: true, body: JSON.stringify(product) }); },
        async importStaffProducts(products) { return request('/staff/products/import', { method: 'POST', staff: true, body: JSON.stringify({ products }) }); },
        async copyStaffProducts(ids) { return request('/staff/products/bulk-copy', { method: 'POST', staff: true, body: JSON.stringify({ ids }) }); },
        async archiveStaffProducts(ids) { return request('/staff/products/bulk-archive', { method: 'POST', staff: true, body: JSON.stringify({ ids }) }); },
        async updateStaffProduct(id, product) { return request('/staff/products/' + encodeURIComponent(id), { method: 'PATCH', staff: true, body: JSON.stringify(product) }); },
        async deleteStaffProduct(id) { return request('/staff/products/' + encodeURIComponent(id), { method: 'DELETE', staff: true }); },
        async getStaffPromotions() { return request('/staff/promotions', { staff: true }); },
        async createStaffPromotion(promotion) { return request('/staff/promotions', { method: 'POST', staff: true, body: JSON.stringify(promotion) }); },
        async updateStaffPromotion(id, promotion) { return request('/staff/promotions/' + encodeURIComponent(id), { method: 'PATCH', staff: true, body: JSON.stringify(promotion) }); },
        async deleteStaffPromotion(id) { return request('/staff/promotions/' + encodeURIComponent(id), { method: 'DELETE', staff: true }); },
        async updateStaffOrder(id, status) {
            return request(`/staff/orders/${encodeURIComponent(id)}`, { method: 'PATCH', staff: true, body: JSON.stringify({ status }) });
        }
    };

    window.SportApi = api;

    async function syncCatalog() {
        if (!window.SportStore) return;
        try {
            const [productResponse, promotionResponse] = await Promise.all([api.getProducts(), request('/promotions')]);
            if (Array.isArray(productResponse.products)) SportStore.saveProducts(productResponse.products);
            if (Array.isArray(promotionResponse.promotions)) SportStore.savePromotions(promotionResponse.promotions);
            window.dispatchEvent(new CustomEvent('sportstore:api-sync'));
        } catch (error) {
            console.warn('Không thể đồng bộ dữ liệu từ backend:', error.message);
        }
    }

    async function applyBanner() {
        const hero = document.querySelector('[data-store-banner]');
        if (!hero) return;
        try {
            const { banners } = await request('/banners');
            const banner = banners?.[0];
            if (!banner) return;
            const firstSlide = hero.querySelector('[data-hero-slide]');
            const eyebrow = hero.querySelector('[data-banner-eyebrow]');
            const title = hero.querySelector('[data-banner-title]');
            const subtitle = hero.querySelector('[data-banner-subtitle]');
            const link = hero.querySelector('[data-banner-link]');
            const image = firstSlide || hero.querySelector('[data-banner-image]');
            if (eyebrow) eyebrow.textContent = banner.eyebrow || '';
            if (title) title.textContent = banner.title || '';
            if (subtitle) subtitle.textContent = banner.subtitle || '';
            if (firstSlide) {
                firstSlide.dataset.heroEyebrow = banner.eyebrow || '';
                firstSlide.dataset.heroTitle = banner.title || '';
                firstSlide.dataset.heroDescription = banner.subtitle || '';
                firstSlide.dataset.heroCta = banner.ctaLabel || 'Khám phá';
                firstSlide.dataset.heroUrl = banner.ctaUrl && banner.ctaUrl.startsWith('/') && !banner.ctaUrl.startsWith('//') ? banner.ctaUrl : '/products';
            }
            if (link) {
                link.textContent = `${banner.ctaLabel || 'Khám phá'} →`;
                link.href = banner.ctaUrl && banner.ctaUrl.startsWith('/') && !banner.ctaUrl.startsWith('//') ? banner.ctaUrl : '/products';
            }
            if (typeof banner.image === 'string') {
                const localImage = banner.image.startsWith('/images/') && !banner.image.includes('..');
                const remoteImage = /^https:\/\/[\w.-]+(?:\/|$)/i.test(banner.image);
                if (localImage || remoteImage) {
                    const safeImage = banner.image.replace(/["\\]/g, '');
                    if (image) image.src = safeImage;
                }
            }
            window.dispatchEvent(new Event('sportstore:banner-updated'));
        } catch (error) {
            console.warn('Không thể tải banner:', error.message);
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        syncCatalog();
        applyBanner();
    });
}());






