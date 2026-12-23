function renderOrderDetail(order) {
    document.getElementById('orderNumber').textContent = order.id || '';
    document.getElementById('orderDetailStatus').textContent = order.status || 'Đang xử lý';
    document.getElementById('orderDetailRecipient').textContent = `${order.name || 'Khách hàng'} · ${order.phone || 'Chưa có số điện thoại'}`;
    document.getElementById('orderDetailAddress').textContent = order.address || 'Chưa có địa chỉ giao hàng';

    if (order.status === 'Đã hoàn tất' && !document.querySelector('[data-return-order-link]')) {
        const returnLink = document.createElement('a');
        returnLink.className = 'button button-outline';
        returnLink.href = `/returns?order=${encodeURIComponent(order.id || '')}`;
        returnLink.textContent = 'Yêu cầu đổi trả';
        returnLink.dataset.returnOrderLink = '';
        document.querySelector('.summary-card').append(returnLink);
    }

    document.getElementById('orderDetailSubtotal').textContent = `${Number(order.subtotal ?? order.total ?? 0).toLocaleString('vi-VN')}đ`;
    document.getElementById('orderDetailTotal').textContent = `${Number(order.total || 0).toLocaleString('vi-VN')}đ`;
    if (Number(order.discount) > 0) {
        document.getElementById('orderDetailDiscountRow').hidden = false;
        document.getElementById('orderDetailDiscount').textContent = `−${Number(order.discount).toLocaleString('vi-VN')}đ${order.voucherCode ? ` · ${order.voucherCode}` : ''}`;
    }

    const itemRows = document.getElementById('orderDetailItems');
    itemRows.replaceChildren();
    (Array.isArray(order.items) ? order.items : []).forEach(item => {
        const row = document.createElement('tr');
        const variants = [item.color, item.size].filter(Boolean).join(' · ');
        const values = [
            `${item.name || 'Sản phẩm'}${variants ? ` · ${variants}` : ''}`,
            `${Number(item.price || 0).toLocaleString('vi-VN')}đ`,
            Number(item.quantity) || 0,
            `${(Number(item.price || 0) * (Number(item.quantity) || 0)).toLocaleString('vi-VN')}đ`
        ];
        values.forEach(value => {
            const cell = document.createElement('td');
            cell.textContent = String(value);
            row.append(cell);
        });
        itemRows.append(row);
    });

    if (order.paymentMethod === 'BANK') {
        const payment = order.payment || {};
        const panel = document.getElementById('orderPaymentQR');
        const image = document.getElementById('orderPaymentQrImage');
        panel.hidden = false;
        document.getElementById('orderPaymentNote').textContent = payment.note || 'Quét mã bằng ứng dụng ngân hàng để thanh toán.';
        if (typeof payment.qrUrl === 'string' && (/^https:\/\//i.test(payment.qrUrl) || payment.qrUrl.startsWith('/images/'))) {
            image.src = payment.qrUrl;
            image.hidden = false;
        }
        const account = [payment.bank, payment.accountNo, payment.accountName].filter(Boolean).join(' · ');
        document.getElementById('orderPaymentAccount').textContent = account ? `Tài khoản nhận tiền: ${account} · Nội dung: SportStore ${order.id || ''}` : '';
    }
}

async function loadOrderDetail() {
    const account = SportApi.getSession();
    const requestedId = new URLSearchParams(location.search).get('id') || '';
    let order = null;
    let errorMessage = 'Không tìm thấy đơn hàng trong tài khoản này.';
    if (account?.role === 'customer' && requestedId) {
        try {
            const response = await SportApi.request(`/my/orders/${encodeURIComponent(requestedId)}`);
            order = response.order;
        } catch (error) {
            errorMessage = error.message || errorMessage;
        }
    }

    if (order) {
        renderOrderDetail(order);
        return;
    }

    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 4;
    cell.textContent = account?.role === 'customer' ? errorMessage : 'Đăng nhập bằng tài khoản khách hàng để xem đơn hàng.';
    row.append(cell);
    document.getElementById('orderDetailItems').replaceChildren(row);
}

document.addEventListener('DOMContentLoaded', () => { loadOrderDetail(); });
