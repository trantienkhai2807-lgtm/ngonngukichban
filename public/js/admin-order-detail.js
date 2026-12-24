document.addEventListener('DOMContentLoaded', async () => {
    const requestedId = new URLSearchParams(location.search).get('id');
    const heading = document.getElementById('orderDetailHeading');
    if (!requestedId) {
        heading.textContent = 'Không tìm thấy mã đơn hàng.';
        return;
    }
    try {
        const { order } = await SportApi.getStaffOrder(requestedId);
        renderPaymentReconciliation(order);
        heading.textContent = `Mã đơn ${order.id}`;
        document.getElementById('orderDetailStatus').textContent = order.status || 'Chưa cập nhật';
        document.getElementById('orderDetailTotal').textContent = SportStore.currency(order.total);
        const date = new Date(order.createdAt);
        document.getElementById('orderDetailDate').textContent = Number.isNaN(date.getTime())
            ? (order.createdAt || '—')
            : date.toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
        document.getElementById('orderDetailCustomer').textContent = `Người nhận: ${order.name || 'Khách hàng'} · ${order.phone || order.customerEmail || 'Chưa có thông tin liên hệ'}`;
        document.getElementById('orderDetailAddress').textContent = `Địa chỉ: ${order.address || 'Chưa có địa chỉ giao hàng'}`;
        document.getElementById('orderDetailDiscount').textContent = Number(order.discount) > 0
            ? `Ưu đãi: −${SportStore.currency(order.discount)}${order.voucherCode ? ` · ${order.voucherCode}` : ''}`
            : 'Ưu đãi: Không áp dụng';
        const body = document.getElementById('orderDetailItems');
        order.items.forEach(item => {
            const row = document.createElement('tr');
            const price = Number(item.price || 0);
            const quantity = Number(item.quantity || 0);
            [[item.color, item.size].filter(Boolean).length ? `${item.name} · ${[item.color, item.size].filter(Boolean).join(' · ')}` : item.name, SportStore.currency(price), String(quantity), SportStore.currency(price * quantity)]
                .forEach(value => {
                    const cell = document.createElement('td');
                    cell.textContent = value;
                    row.append(cell);
                });
            body.append(row);
        });
    } catch (error) {
        heading.textContent = error.message || 'Không tải được chi tiết đơn hàng.';
    }
});
