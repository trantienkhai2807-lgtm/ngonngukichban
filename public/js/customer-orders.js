async function renderMyOrders() {
    const account = SportApi.getSession();
    const orderRows = document.getElementById('myOrderRows');
    const table = document.querySelector('.table-card');
    const empty = document.getElementById('ordersEmpty');
    const emptyTitle = empty.querySelector('strong');
    const emptyText = empty.querySelector('span');
    const emptyLink = empty.querySelector('a');
    let orders = [];

    if (account?.role !== 'customer') {
        emptyTitle.textContent = 'Đăng nhập để xem đơn hàng';
        emptyText.textContent = 'Lịch sử mua hàng được lưu trong tài khoản khách hàng của bạn.';
        emptyLink.href = '/login';
        emptyLink.textContent = 'Đăng nhập';
    } else {
        try {
            const response = await SportApi.request('/my/orders');
            orders = Array.isArray(response.orders) ? response.orders : [];
        } catch (error) {
            emptyTitle.textContent = 'Không tải được đơn hàng';
            emptyText.textContent = error.message || 'Vui lòng kiểm tra kết nối rồi thử lại.';
            emptyLink.href = '/my-orders';
            emptyLink.textContent = 'Thử lại';
        }
    }

    orderRows.replaceChildren();
    orders.forEach(order => {
        const row = document.createElement('tr');
        const id = document.createElement('td');
        const link = document.createElement('a');
        link.href = `/order-detail?id=${encodeURIComponent(order.id || '')}`;
        link.textContent = order.id || '—';
        id.append(link);

        const products = document.createElement('td');
        products.textContent = (Array.isArray(order.items) ? order.items : []).map(item => {
            const variants = [item.color, item.size].filter(Boolean).join(' · ');
            return `${item.name || 'Sản phẩm'}${variants ? ` · ${variants}` : ''} × ${Number(item.quantity) || 0}`;
        }).join(', ');

        const date = document.createElement('td');
        const orderDate = new Date(order.createdAt);
        date.textContent = Number.isNaN(orderDate.getTime()) ? (order.createdAt || '—') : orderDate.toLocaleDateString('vi-VN');

        const statusCell = document.createElement('td');
        const status = document.createElement('span');
        status.className = 'status';
        status.textContent = order.status || 'Đang xử lý';
        const detailLink = document.createElement('a');
        detailLink.href = link.href;
        detailLink.className = 'order-detail-link';
        detailLink.textContent = 'Chi tiết';
        statusCell.append(status, document.createTextNode(' '), detailLink);
        row.append(id, products, date, statusCell);
        orderRows.append(row);
    });

    table.hidden = orders.length === 0;
    empty.hidden = orders.length > 0;
}

document.addEventListener('DOMContentLoaded', () => { renderMyOrders(); });
