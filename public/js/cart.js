function formatCurrency(value) {
    return `${Number(value).toLocaleString('vi-VN')}đ`;
}

function currentCartItemPrice(item) {
    const product = SportStore.getProduct(item.productId ?? item.id);
    return product ? SportStore.getDiscountedPrice(product, Number(item.quantity) || 1) : Number(item.price || 0);
}

function renderCart() {
    const body = document.getElementById('cartTableBody');
    if (!body) return;

    const cart = getCart();
    const total = cart.reduce((sum, item) => sum + currentCartItemPrice(item) * Number(item.quantity), 0);
    body.replaceChildren();
    cart.forEach(item => {
        const row = document.createElement('tr');
        const name = document.createElement('td');
        name.className = 'cart-product-cell';
        const productName = document.createElement('strong');
        productName.textContent = item.name;
        const variant = document.createElement('small');
        variant.textContent = [item.color, item.size].filter(Boolean).join(' · ');
        name.append(productName);
        if (variant.textContent) name.append(variant);
        const price = document.createElement('td');
        price.className = 'cart-unit-price';
        const unitPrice = currentCartItemPrice(item);
        const cartProduct = SportStore.getProduct(item.productId ?? item.id);
        if (cartProduct && unitPrice < Number(cartProduct.price)) {
            const oldPrice = document.createElement('del');
            oldPrice.className = 'price-before-discount';
            oldPrice.textContent = formatCurrency(cartProduct.price);
            const newPrice = document.createElement('strong');
            newPrice.className = 'price-after-discount';
            newPrice.textContent = formatCurrency(unitPrice);
            price.append(oldPrice, newPrice);
        } else {
            price.textContent = formatCurrency(unitPrice);
        }
        const quantityCell = document.createElement('td');
        const quantity = document.createElement('span');
        quantity.className = 'quantity-control';
        [[-1, '−', 'Giảm'], [1, '+', 'Tăng']].forEach(([delta, label, action]) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = label;
            button.setAttribute('aria-label', `${action} số lượng ${item.name}`);
            button.addEventListener('click', () => changeCartQuantity(item, delta));
            quantity.append(button);
            if (delta === -1) {
                const count = document.createElement('span');
                count.textContent = item.quantity;
                quantity.append(count);
            }
        });
        quantityCell.append(quantity);
        const subtotal = document.createElement('td');
        subtotal.textContent = formatCurrency(unitPrice * item.quantity);
        const removeCell = document.createElement('td');
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'remove-item';
        remove.textContent = 'Xóa';
        remove.addEventListener('click', () => removeCartItem(item));
        removeCell.append(remove);
        row.append(name, price, quantityCell, subtotal, removeCell);
        body.append(row);
    });

    const itemsCard = document.getElementById('cartItemsCard');
    const summary = document.getElementById('cartSummary');
    const empty = document.getElementById('cartEmpty');
    if (itemsCard) itemsCard.hidden = cart.length === 0;
    if (summary) summary.hidden = cart.length === 0;
    if (empty) empty.hidden = cart.length !== 0;
    ['subtotalPrice', 'totalPrice'].forEach(id => {
        const element = document.getElementById(id);
        if (element) element.textContent = formatCurrency(id === 'totalPrice' ? getCartTotals().total : total);
    });
    const discountRow = document.getElementById('discountRow');
    if (discountRow) discountRow.hidden = getCartTotals().discount <= 0;
    const discountPrice = document.getElementById('discountPrice');
    if (discountPrice) discountPrice.textContent = `−${formatCurrency(getCartTotals().discount)}`;
    const voucherCode = document.getElementById('voucherCode');
    if (voucherCode) voucherCode.value = localStorage.getItem('sportstoreVoucher') || '';
}

function getCartTotals() {
    const cart = getCart();
    const subtotal = cart.reduce((sum, item) => sum + currentCartItemPrice(item) * Number(item.quantity), 0);
    const code = localStorage.getItem('sportstoreVoucher');
    const promotion = code && window.SportStore ? SportStore.getPromotion(code) : null;
    const eligibleSubtotal = promotion ? cart.reduce((sum, item) => {
        const productId = item.productId ?? item.id;
        const product = SportStore.getProduct(productId);
        const matchesProduct = !promotion.productId || String(promotion.productId) === String(productId);
        const matchesCategory = !promotion.category || String(promotion.category).trim().toLocaleLowerCase('vi')
            === String(product?.category || '').trim().toLocaleLowerCase('vi');
        return matchesProduct && matchesCategory ? sum + currentCartItemPrice(item) * Number(item.quantity) : sum;
    }, 0) : 0;
    const discount = promotion ? Math.round(eligibleSubtotal * promotion.discount / 100) : 0;
    return { subtotal, discount, total: subtotal - discount, promotion };
}

function sameCartVariant(left, right) {
    return String(left.productId ?? left.id) === String(right.productId ?? right.id)
        && (left.size || '') === (right.size || '') && (left.color || '') === (right.color || '');
}

function changeCartQuantity(target, amount) {
    const cart = getCart();
    const item = cart.find(product => sameCartVariant(product, target));
    if (!item) return;
    const product = SportStore.getProduct(item.productId ?? item.id);
    const productQuantity = cart.filter(productItem => String(productItem.productId ?? productItem.id) === String(item.productId ?? item.id))
        .reduce((total, productItem) => total + Number(productItem.quantity), 0);
    if (amount > 0 && product && productQuantity + amount > Number(product.stock)) {
        showStoreToast(`Chỉ còn ${product.stock} sản phẩm trong kho.`, 'error');
        return;
    }
    item.quantity += amount;
    saveCart(cart.filter(product => product.quantity > 0));
    if (amount < 0) trackCommerceEvent('cart_remove', { productId: item.productId ?? item.id, quantity: 1 });
    renderCart();
}

function removeCartItem(target) {
    saveCart(getCart().filter(item => !sameCartVariant(item, target)));
    trackCommerceEvent('cart_remove', { productId: target.productId ?? target.id, quantity: target.quantity });
    renderCart();
}

async function loadCheckoutAddresses() {
    const select = document.getElementById('savedAddressSelect');
    const saveChoice = document.getElementById('saveAddressChoice');
    const account = getCurrentAccount();
    if (!select || account?.role !== 'customer' || !window.SportApi) {
        if (saveChoice) saveChoice.hidden = true;
        return;
    }
    try {
        const response = await SportApi.getMyAddresses();
        const addresses = response.addresses || [];
        select.replaceChildren(new Option(addresses.length ? 'Chọn địa chỉ đã lưu' : 'Chưa có địa chỉ đã lưu', ''));
        addresses.forEach(address => select.add(new Option(`${address.name} · ${address.address}${address.isDefault ? ' (Mặc định)' : ''}`, address.id)));
        select.closest('.saved-address-picker').hidden = false;
        select.addEventListener('change', () => {
            const address = addresses.find(item => item.id === select.value);
            if (!address) {
                if (saveChoice) saveChoice.hidden = false;
                return;
            }
            document.getElementById('checkoutName').value = address.name;
            document.getElementById('checkoutPhone').value = address.phone;
            document.getElementById('checkoutAddress').value = address.address;
            if (saveChoice) saveChoice.hidden = true;
        });
        ['checkoutAddress', 'checkoutName', 'checkoutPhone'].forEach(id => document.getElementById(id)?.addEventListener('input', () => {
            if (select.value) select.value = '';
            if (saveChoice) saveChoice.hidden = false;
        }));
        const defaultAddress = addresses.find(item => item.isDefault);
        if (defaultAddress) {
            select.value = defaultAddress.id;
            select.dispatchEvent(new Event('change'));
        } else if (saveChoice) {
            saveChoice.hidden = false;
        }
    } catch (error) {
        select.closest('.saved-address-picker').hidden = true;
        console.warn('Không thể tải địa chỉ khách hàng:', error.message);
    }
}

function renderCheckout() {
    const items = document.getElementById('checkoutItems');
    if (!items) return;
    const cart = getCart();
    const empty = document.getElementById('checkoutEmpty');
    const submit = document.getElementById('placeOrderButton');
    if (empty) empty.hidden = cart.length > 0;
    if (submit) submit.disabled = cart.length === 0;
    items.replaceChildren();
    cart.forEach(item => {
        const row = document.createElement('div');
        row.className = 'summary-row';
        const variant = [item.color, item.size].filter(Boolean).join(' · ');
        row.textContent = `${item.name}${variant ? ` · ${variant}` : ''} × ${item.quantity}`;
        const linePrices = document.createElement('span');
        linePrices.className = 'checkout-line-prices';
        const quantity = Number(item.quantity) || 1;
        const product = SportStore.getProduct(item.productId ?? item.id);
        const currentUnitPrice = currentCartItemPrice(item);
        if (product && currentUnitPrice < Number(product.price)) {
            const oldTotal = document.createElement('del');
            oldTotal.textContent = formatCurrency(Number(product.price) * quantity);
            linePrices.append(oldTotal);
        }
        const currentTotal = document.createElement('strong');
        currentTotal.textContent = formatCurrency(currentUnitPrice * quantity);
        linePrices.append(currentTotal);
        row.append(linePrices);
        items.append(row);
    });
    const totals = getCartTotals();
    const oldTotal = document.getElementById('checkoutSubtotal');
    if (oldTotal) oldTotal.textContent = formatCurrency(totals.subtotal);
    const discountLine = document.getElementById('checkoutDiscount');
    if (discountLine) {
        discountLine.hidden = totals.discount <= 0;
        discountLine.querySelector('strong').textContent = `−${formatCurrency(totals.discount)}`;
    }
    document.getElementById('checkoutTotal').textContent = formatCurrency(totals.total);
    const currentUser = window.SportApi?.getSession?.() || null;
    const name = document.getElementById('checkoutName');
    const phone = document.getElementById('checkoutPhone');
    const email = document.getElementById('checkoutEmail');
    if (name && currentUser && !name.value) name.value = currentUser.name || '';
    if (phone && currentUser && !phone.value) phone.value = currentUser.phone || '';
    if (email && currentUser) {
        email.value = currentUser.email;
        email.readOnly = true;
    }
}

async function loadPaymentQrPreview() {
    const preview = document.getElementById('checkoutQrPreview');
    const method = document.getElementById('checkoutPayment');
    if (!preview || !method) return;
    preview.hidden = method.value !== 'BANK';
    if (preview.hidden || !window.SportApi) return;
    const note = document.getElementById('checkoutQrPreviewNote');
    const image = document.getElementById('checkoutQrPreviewImage');
    try {
        const response = await SportApi.request('/payment/qr');
        const payment = response.payment || {};
        note.textContent = payment.note || 'Quét mã bằng ứng dụng ngân hàng.';
        image.hidden = !payment.qrUrl;
        if (payment.qrUrl) image.src = payment.qrUrl;
        const account = [payment.bank, payment.accountNo, payment.accountName].filter(Boolean).join(' · ');
        document.getElementById('checkoutQrPreviewAccount').textContent = account ? `Tài khoản nhận tiền: ${account}` : '';
    } catch (error) {
        image.hidden = true;
        note.textContent = error.message || 'Không tải được mã QR. Hãy kiểm tra cấu hình VietQR.';
    }
}
function showCheckoutConfirmation(order) {
    const panel = document.getElementById('checkoutConfirmation');
    document.getElementById('checkoutQrPreview').hidden = true;
    const payment = order.payment || {};
    const isBank = order.paymentMethod === 'BANK';
    document.getElementById('checkoutConfirmationTitle').textContent = isBank ? 'Đơn hàng đã được tạo — quét QR để thanh toán' : 'Đặt hàng thành công';
    document.getElementById('checkoutConfirmationOrder').textContent = `Mã đơn ${order.id} · Tổng thanh toán ${formatCurrency(order.total)}`;
    document.getElementById('checkoutPaymentNote').textContent = isBank
        ? payment.note || 'Quét mã bằng ứng dụng ngân hàng. Nhân viên sẽ đối soát giao dịch.'
        : 'Đơn hàng sẽ được thanh toán khi nhận hàng.';
    const qr = document.getElementById('checkoutPaymentQr');
    const showQr = isBank && Boolean(payment.qrUrl);
    qr.hidden = !showQr;
    if (showQr) {
        qr.onerror = () => {
            qr.hidden = true;
            document.getElementById('checkoutPaymentNote').textContent = 'Không tải được ảnh QR. Bạn vẫn có thể chuyển khoản theo thông tin tài khoản bên dưới.';
        };
        qr.src = payment.qrUrl;
    } else {
        qr.removeAttribute('src');
        qr.onerror = null;
    }
    const account = isBank ? [payment.bank, payment.accountNo, payment.accountName].filter(Boolean).join(' · ') : '';
    document.getElementById('checkoutPaymentAccount').textContent = account ? `Tài khoản nhận tiền: ${account} · Nội dung: SportStore ${order.id}` : '';
    document.getElementById('checkoutOrderLink').href = `/order-detail?id=${encodeURIComponent(order.id)}`;
    panel.hidden = false;
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
document.addEventListener('DOMContentLoaded', async () => {
    const checkoutPage = Boolean(document.getElementById('checkoutForm'));
    if (checkoutPage) {
        const cartLoaded = await (window.__sportstoreCartReady || Promise.resolve(true));
        if (cartLoaded && !getCart().length) {
            window.location.replace('/cart');
            return;
        }
    }
    renderCart();
    renderCheckout();
    loadCheckoutAddresses();
    loadPaymentQrPreview();
    document.getElementById('checkoutPayment')?.addEventListener('change', loadPaymentQrPreview);
    document.getElementById('applyVoucher')?.addEventListener('click', () => {
        const field = document.getElementById('voucherCode');
        const message = document.getElementById('voucherMessage');
        const promotion = SportStore.getPromotion(field.value);
        if (!promotion) {
            localStorage.removeItem('sportstoreVoucher');
            message.textContent = 'Mã không hợp lệ, đã hết hạn hoặc hết lượt sử dụng.';
            message.className = 'voucher-message is-error';
        } else {
            localStorage.setItem('sportstoreVoucher', promotion.code);
            message.textContent = `Đã áp dụng ${promotion.code}: giảm ${promotion.discount}%.`;
            message.className = 'voucher-message is-success';
        }
        renderCart();
    });
    const form = document.getElementById('checkoutForm');
    if (!form) return;
    form.addEventListener('submit', async event => {
        event.preventDefault();
        const submitButton = document.getElementById('placeOrderButton');
        if (submitButton?.disabled) return;
        if (submitButton) submitButton.disabled = true;
        const cart = getCart();
        const message = document.getElementById('checkoutMessage');
        if (!cart.length) {
            message.textContent = 'Giỏ hàng đang trống.';
            if (submitButton) submitButton.disabled = false;
            return;
        }
        if (!window.SportApi) {
            message.textContent = 'Chưa kết nối được backend. Hãy tải lại trang.';
            if (submitButton) submitButton.disabled = false;
            return;
        }
        const formData = new FormData(form);
        const account = window.SportApi?.getSession?.() || null;
        let checkoutRequestKey = '';
        try {
            trackCommerceEvent('checkout_start', { quantity: cart.reduce((sum, item) => sum + Number(item.quantity), 0) });
            if (account?.role === 'customer' && formData.get('saveAddress') === 'on' && !document.getElementById('savedAddressSelect')?.value) {
                await SportApi.createMyAddress({
                    name: String(formData.get('name')).trim(),
                    phone: String(formData.get('phone')).trim(),
                    address: String(formData.get('address')).trim(),
                    isDefault: formData.get('defaultAddress') === 'on'
                });
            }
            const orderRequest = {
                customer: {
                    name: String(formData.get('name')).trim(),
                    phone: String(formData.get('phone')).trim(),
                    address: String(formData.get('address')).trim(),
                    email: account?.email || String(formData.get('email') || '').trim().toLowerCase()
                },
                paymentMethod: String(formData.get('payment') || 'COD'),
                analyticsSessionId: getCommerceSessionId(),
                voucherCode: localStorage.getItem('sportstoreVoucher') || '',
                items: cart.map(item => ({ productId: item.productId ?? item.id, quantity: item.quantity, size: item.size || '', color: item.color || '' }))
            };
            try { checkoutRequestKey = sessionStorage.getItem('sportstoreCheckoutKey') || ''; } catch (_) { checkoutRequestKey = window.__sportstoreCheckoutKey || ''; }
            if (!checkoutRequestKey) checkoutRequestKey = window.crypto?.randomUUID?.() || `checkout-${Date.now()}-${Math.random().toString(36).slice(2)}`;
            window.__sportstoreCheckoutKey = checkoutRequestKey;
            try { sessionStorage.setItem('sportstoreCheckoutKey', checkoutRequestKey); } catch (_) { /* keep the retry key in memory */ }
            const response = await SportApi.createOrder({ ...orderRequest, idempotencyKey: checkoutRequestKey });
            const order = response.order;
            clearCart();
            localStorage.removeItem('sportstoreVoucher');
            try { sessionStorage.removeItem('sportstoreCheckoutKey'); } catch (_) { /* checkout already completed */ }
            window.__sportstoreCheckoutKey = '';
            document.getElementById('checkoutMessage').textContent = `Đã tạo đơn hàng ${order.id}. Thông tin giao hàng được giữ nguyên.`;
            submitButton.textContent = 'Đơn hàng đã được tạo';
            showCheckoutConfirmation(order);
            await SportApi.refreshCatalog();
        } catch (error) {
            if (String(error.message || '').includes('Mã yêu cầu này đã được dùng')) {
                try { sessionStorage.removeItem('sportstoreCheckoutKey'); } catch (_) { /* allow a fresh retry */ }
                window.__sportstoreCheckoutKey = '';
                message.textContent = 'Thông tin đơn hàng đã thay đổi. Hãy nhấn đặt hàng lại để tạo yêu cầu mới.';
            } else message.textContent = error.message || 'Không thể tạo đơn hàng. Vui lòng thử lại.';
            if (submitButton) submitButton.disabled = false;
        }
    });
    window.addEventListener('sportstore:cart-change', () => { renderCart(); renderCheckout(); });
});


