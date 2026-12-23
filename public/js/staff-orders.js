let backendOrders = [];

document.addEventListener('DOMContentLoaded', () => {
    const lookup = document.getElementById('lookupSearch');
    lookup?.addEventListener('input', event => {
        const query = event.target.value.trim().toLocaleLowerCase('vi');
        document.querySelectorAll('#lookupRows tr').forEach(row => {
            row.hidden = !row.textContent.toLocaleLowerCase('vi').includes(query);
        });
    });
    renderLookupProducts();
    if (document.getElementById('staffOrderRows')) {
        refreshStaffOrders();
        window.setInterval(refreshStaffOrders, 5000);
    }
});

async function refreshStaffOrders() {
    if (!window.SportApi) return;
    try {
        const response = await SportApi.getStaffOrders();
        backendOrders = response.orders || [];
        renderStaffOrders();
    } catch (error) {
        const alert = document.getElementById('staffOrderAlert');
        if (alert) alert.textContent = error.message || 'Không tải được đơn hàng';
    }
}

async function updateOrderStatus(orderId, status) {
    try {
        const response = await SportApi.updateStaffOrder(orderId, status);
        backendOrders = backendOrders.map(order => order.id === orderId ? response.order : order);
        renderStaffOrders();
    } catch (error) {
        window.alert(error.message || 'Không cập nhật được trạng thái đơn hàng.');
    }
}

function renderStaffOrders() {
    const body = document.getElementById('staffOrderRows');
    if (!body) return;
    const orders = backendOrders;
    const newCount = orders.filter(order => ['Chờ xác nhận', 'Đã tiếp nhận'].includes(order.status)).length;
    const preparingCount = orders.filter(order => order.status === 'Đã xác nhận').length;
    const readyCount = orders.filter(order => order.status === 'Đang giao hàng').length;
    document.getElementById('staffNewOrders')?.replaceChildren(document.createTextNode(String(newCount)));
    document.getElementById('staffPreparingOrders')?.replaceChildren(document.createTextNode(String(preparingCount)));
    document.getElementById('staffReadyOrders')?.replaceChildren(document.createTextNode(String(readyCount)));
    const alert = document.getElementById('staffOrderAlert');
    if (alert) alert.textContent = `${newCount} đơn cần xác nhận`;
    body.replaceChildren();
    if (!orders.length) {
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = 6;
        cell.className = 'empty-note';
        cell.textContent = 'Chưa có đơn hàng nào.';
        row.append(cell);
        body.append(row);
        return;
    }
    orders.slice().reverse().forEach(order => {
        const row = document.createElement('tr');
        const orderCell = document.createElement('td');
        const id = document.createElement('strong');
        id.textContent = `#${order.id}`;
        const date = document.createElement('span');
        date.className = 'table-subtext';
        const orderDate = new Date(order.createdAt);
        date.textContent = `Khách đặt: ${Number.isNaN(orderDate.getTime()) ? order.createdAt : orderDate.toLocaleString('vi-VN')}`;
        orderCell.append(id, date);
        const confirmed = document.createElement('span');
        confirmed.className = 'table-subtext';
        confirmed.textContent = order.confirmedAt ? `Nhân viên xác nhận: ${new Date(order.confirmedAt).toLocaleString('vi-VN')}` : 'Chưa xác nhận';
        orderCell.append(confirmed);
        const customer = document.createElement('td');
        customer.textContent = order.name || 'Khách hàng';
        const products = document.createElement('td');
        products.textContent = order.items.map(item => `${item.name}${[item.color, item.size].filter(Boolean).length ? ` · ${[item.color, item.size].filter(Boolean).join(' · ')}` : ''} × ${item.quantity}`).join(', ');
        const stock = document.createElement('td');
        const stockBadge = document.createElement('span');
        stockBadge.className = 'badge in-stock';
        const sufficient = order.items.every(item => {
            const product = SportStore.getProduct(item.productId ?? item.id);
            return product && Number(product.stock) >= Number(item.quantity);
        });
        stockBadge.textContent = sufficient || order.stockDeducted ? 'Đã kiểm tra' : 'Cần kiểm tra';
        stockBadge.className = `badge ${sufficient || order.stockDeducted ? 'in-stock' : 'low-stock'}`;
        stock.append(stockBadge);
        const statusCell = document.createElement('td');
        const status = document.createElement('span');
        status.className = 'badge low-stock';
        status.textContent = order.status;
        statusCell.append(status);
        const actionCell = document.createElement('td');
        const actions = document.createElement('div');
        actions.className = 'table-actions';
        const detail = document.createElement('a');
        detail.className = 'detail-link';
        detail.href = `/staff/order-detail?id=${encodeURIComponent(order.id)}`;
        detail.textContent = 'Chi tiết';
        actions.append(detail);
        const allowed = {
            'Đã tiếp nhận': ['Đã xác nhận', 'Đã hủy'],
            'Chờ xác nhận': ['Đã xác nhận', 'Đã hủy'],
            'Đã xác nhận': ['Đang giao hàng', 'Đã hủy'],
            'Đang giao hàng': ['Đã hoàn tất']
        };
        [['Đã xác nhận', 'Xác nhận', 'btn-confirm'], ['Đang giao hàng', 'Giao hàng', 'btn-ship'], ['Đã hoàn tất', 'Hoàn tất', 'secondary'], ['Đã hủy', 'Hủy đơn', 'danger']].forEach(([nextStatus, label, className]) => {
            const button = document.createElement('button');
            button.className = className;
            button.textContent = label;
            button.disabled = !allowed[order.status]?.includes(nextStatus);
            button.addEventListener('click', () => updateOrderStatus(order.id, nextStatus));
            actions.append(button);
        });
        actionCell.append(actions);
        row.append(orderCell, customer, products, stock, statusCell, actionCell);
        body.append(row);
    });
}

function renderLookupProducts() {
    const body = document.getElementById('lookupRows');
    if (!body) return;
    body.replaceChildren();
    SportStore.readProducts().filter(product => product.active !== false).forEach(product => {
        const row = document.createElement('tr');
        [product.name, `${product.category} · ${product.sport}`, product.brand, SportStore.currency(SportStore.getDiscountedPrice(product)), (product.sizes || []).join(', '), String(product.stock)].forEach(value => {
            const cell = document.createElement('td');
            cell.textContent = value;
            row.append(cell);
        });
        const state = document.createElement('td');
        const badge = document.createElement('span');
        badge.className = `badge ${product.stock <= 5 ? 'low-stock' : 'in-stock'}`;
        badge.textContent = product.stock > 0 ? `${product.stock <= 5 ? 'Sắp hết · ' : 'Còn hàng · '}${product.stock}` : 'Hết hàng';
        state.append(badge);
        row.append(state);
        row.addEventListener('click', () => {
            const detail = document.getElementById('lookupDetail');
            detail.textContent = `${product.name}: ${product.description} Thông số: ${product.specs}`;
        });
        body.append(row);
    });
}

