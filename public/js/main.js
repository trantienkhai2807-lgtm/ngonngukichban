window.__sportstoreCartReady = Promise.resolve(true);

function getCurrentAccount() {
    return JSON.parse(sessionStorage.getItem('sportstoreSession') || localStorage.getItem('sportstoreSession') || 'null');
}

function getCartStorageKey() {
    const account = getCurrentAccount();
    return account?.role === 'customer' && account.id ? `sportstoreCart:${account.id}` : 'cart';
}

function getCart() {
    const cart = JSON.parse(localStorage.getItem(getCartStorageKey()) || '[]');
    if (!Array.isArray(cart)) throw new Error('Dữ liệu giỏ hàng trong trình duyệt không hợp lệ.');
    if (window.SportStore) {
        cart.forEach(item => {
            const product = SportStore.getProduct(item.productId ?? item.id);
            if (!product) return;
            item.name = product.name;
            item.price = SportStore.getDiscountedPrice(product);
            item.stock = Number(product.stock);
        });
    }
    return cart;
}

function saveCart(cart, sync = true) {
    const key = getCartStorageKey();
    const account = getCurrentAccount();
    localStorage.setItem(key, JSON.stringify(cart));
    window.__sportstoreCartRevision = (window.__sportstoreCartRevision || 0) + 1;
    const revision = window.__sportstoreCartRevision;
    updateCartCount();
    window.dispatchEvent(new CustomEvent('sportstore:cart-change'));
    if (sync && account?.role === 'customer' && window.SportApi) {
        const pendingKey = `sportstoreCartPending:${account.id}`;
        localStorage.setItem(pendingKey, '1');
        window.clearTimeout(window.__sportstoreCartSaveTimer);
        window.__sportstoreCartSaveTimer = window.setTimeout(() => {
            SportApi.saveMyCart(cart.map(item => ({ productId: item.productId ?? item.id, quantity: Number(item.quantity), size: item.size || '', color: item.color || '' })))
                .then(() => { if (window.__sportstoreCartRevision === revision) localStorage.removeItem(pendingKey); })
                .catch(error => console.warn('Không thể đồng bộ giỏ hàng lên tài khoản:', error.message));
        }, 180);
    }
}

function clearCart() {
    const account = getCurrentAccount();
    window.clearTimeout(window.__sportstoreCartSaveTimer);
    if (account?.id) localStorage.removeItem(`sportstoreCartPending:${account.id}`);
    localStorage.removeItem(getCartStorageKey());
    localStorage.removeItem('cart');
    window.__sportstoreCartRevision = (window.__sportstoreCartRevision || 0) + 1;
    updateCartCount();
    window.dispatchEvent(new CustomEvent('sportstore:cart-change'));
}

function getCommerceSessionId() {
    let id = sessionStorage.getItem('sportstoreAnalyticsSession');
    if (!id) {
        id = window.crypto?.randomUUID?.() || `ss-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        sessionStorage.setItem('sportstoreAnalyticsSession', id);
    }
    return id;
}

function trackCommerceEvent(type, details = {}) {
    if (!window.SportApi) return;
    const productId = details.productId == null ? '' : String(details.productId);
    if (type === 'product_view' && productId) {
        const viewKey = `sportstoreViewed:${productId}`;
        if (sessionStorage.getItem(viewKey)) return;
        sessionStorage.setItem(viewKey, '1');
    }
    SportApi.trackCommerceEvent({ type, sessionId: getCommerceSessionId(), productId, quantity: details.quantity || 1 })
        .catch(error => console.debug('Không ghi nhận được sự kiện phân tích:', error.message));
}

function addToCart(id, name, price, quantity, size, color) {
    if (!getCurrentAccount()) {
        showStoreToast('Quý khách vui lòng đăng nhập hoặc đăng ký tài khoản để thêm sản phẩm vào giỏ hàng.', 'error');
        return false;
    }
    const cart = getCart();
    const product = window.SportStore?.getProduct(id);
    if (product && product.active === false) {
        showStoreToast('Sản phẩm hiện đã ngừng kinh doanh.', 'error');
        return false;
    }
    const selectedQuantity = Number(quantity || 1);
    const selectedSize = size || '';
    const selectedColor = color || '';
    const item = cart.find(product => String(product.productId ?? product.id) === String(id)
        && (product.size || '') === selectedSize && (product.color || '') === selectedColor);
    const alreadyAdded = cart.filter(product => String(product.productId ?? product.id) === String(id))
        .reduce((total, product) => total + Number(product.quantity), 0);
    if (!Number.isInteger(selectedQuantity) || selectedQuantity < 1) {
        showStoreToast('Vui lòng chọn số lượng hợp lệ.', 'error');
        return false;
    }
    if (product && alreadyAdded + selectedQuantity > Number(product.stock)) {
        showStoreToast(`Chỉ còn ${product.stock} sản phẩm trong kho.`, 'error');
        return false;
    }
    if (item) {
        item.quantity += selectedQuantity;
    } else {
        cart.push({ id, productId: id, name, price, quantity: selectedQuantity, size: selectedSize, color: selectedColor });
    }
    saveCart(cart);
    trackCommerceEvent('cart_add', { productId: id, quantity: selectedQuantity });
    showStoreToast(`Đã thêm ${name}${selectedColor ? ` · ${selectedColor}` : ''}${selectedSize ? ` · ${selectedSize}` : ''} vào giỏ hàng.`);
    return true;
}

function showStoreToast(message, type) {
    let toast = document.getElementById('storeToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'storeToast';
        toast.className = 'store-toast';
        toast.setAttribute('role', 'status');
        document.body.append(toast);
    }
    toast.textContent = message;
    toast.classList.toggle('is-error', type === 'error');
    toast.classList.add('is-visible');
    window.clearTimeout(showStoreToast.timeout);
    showStoreToast.timeout = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

function updateCartCount() {
    const total = getCart().reduce((sum, item) => sum + item.quantity, 0);
    const countEl = document.getElementById('cartCount');
    if (countEl) countEl.textContent = total;
}

document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    const account = getCurrentAccount();
    if (account?.role === 'customer' && window.SportApi) {
        const revision = window.__sportstoreCartRevision || 0;
        window.__sportstoreCartReady = SportApi.getMyCart().then(async response => {
            if ((window.__sportstoreCartRevision || 0) !== revision) return true;
            const cached = getCart();
            let items = response.items || [];
            const pendingKey = `sportstoreCartPending:${account.id}`;
            if (cached.length && localStorage.getItem(pendingKey)) {
                try {
                    items = (await SportApi.saveMyCart(cached.map(item => ({ productId: item.productId ?? item.id, quantity: item.quantity, size: item.size || '', color: item.color || '' })))).items || [];
                } catch {
                    items = (await SportApi.mergeMyCart(cached.map(item => ({ productId: item.productId ?? item.id, quantity: item.quantity, size: item.size || '', color: item.color || '' })))).items || [];
                }
            } else if (!items.length && cached.length) {
                const merged = await SportApi.mergeMyCart(cached.map(item => ({ productId: item.productId ?? item.id, quantity: item.quantity, size: item.size || '', color: item.color || '' })));
                items = merged.items || [];
            }
            localStorage.setItem(getCartStorageKey(), JSON.stringify(items));
            localStorage.removeItem(pendingKey);
            updateCartCount();
            window.dispatchEvent(new CustomEvent('sportstore:cart-change'));
            return true;
        }).catch(error => {
            console.warn('Không thể tải giỏ hàng tài khoản:', error.message);
            return false;
        });
    }
    document.querySelectorAll('.account-link').forEach(link => {
        link.href = account ? '/profile' : '/login';
    });
    if (window.location.pathname === '/profile' && !account) {
        window.location.replace('/login');
        return;
    }

    const launcher = document.getElementById('chatLauncher');
    const chat = document.getElementById('chatbot-widget');
    if (launcher && chat) {
        launcher.addEventListener('click', () => {
            const isOpen = chat.classList.toggle('is-open');
            launcher.setAttribute('aria-expanded', String(isOpen));
            if (isOpen) document.getElementById('userInput')?.focus();
        });
    }
});
