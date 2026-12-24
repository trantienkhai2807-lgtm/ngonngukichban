function displayStaffDate(value) {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString('vi-VN');
}

async function loadStaffOrderDetail() {
    const orderId = new URLSearchParams(location.search).get('id');
    try {
        const response = await SportApi.getStaffOrder(orderId);
        const order = response.order;
        renderPaymentReconciliation(order);
        document.getElementById('staffOrderNumber').textContent = `#${order.id}`;
        document.getElementById('staffOrderPlaced').textContent = displayStaffDate(order.createdAt);
        document.getElementById('staffOrderConfirmed').textContent = order.confirmedAt ? `${displayStaffDate(order.confirmedAt)}${order.confirmedBy ? ` · ${order.confirmedBy}` : ''}` : 'Chưa xác nhận';
        document.getElementById('staffOrderStatus').textContent = order.status;
        document.getElementById('staffOrderCustomer').textContent = order.name || 'Khách hàng';
        document.getElementById('staffOrderPhone').textContent = order.phone || '—';
        document.getElementById('staffOrderEmail').textContent = order.customerEmail || '—';
        document.getElementById('staffOrderAddress').textContent = order.address || '—';
        document.getElementById('staffOrderPayment').textContent = order.paymentMethod === 'BANK' ? 'Chuyển khoản' : 'Thanh toán khi nhận hàng';
        const body = document.getElementById('staffOrderItems');
        (order.items || []).forEach(item => {
            const row = document.createElement('tr');
            [item.name, [item.color, item.size].filter(Boolean).join(' · ') || '—', `${Number(item.price).toLocaleString('vi-VN')}đ`, String(item.quantity), `${(Number(item.price) * Number(item.quantity)).toLocaleString('vi-VN')}đ`].forEach(value => {
                const cell = document.createElement('td');
                cell.textContent = value;
                row.append(cell);
            });
            body.append(row);
        });
        document.getElementById('staffOrderTotal').textContent = `${Number(order.total).toLocaleString('vi-VN')}đ`;
        const history = document.getElementById('staffOrderHistory');
        const entries = Array.isArray(order.statusHistory) ? order.statusHistory : [{ status: order.status, at: order.createdAt }];
        entries.forEach(entry => {
            const line = document.createElement('p');
            line.textContent = `${displayStaffDate(entry.at)} · ${entry.status}${entry.by ? ` · ${entry.by}` : ''}`;
            history.append(line);
        });
    } catch (error) {
        document.getElementById('staffOrderNumber').textContent = 'Không tìm thấy đơn hàng';
    }
}

document.addEventListener('DOMContentLoaded', loadStaffOrderDetail);
