let customerOrders = [];

function formatReturnDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? (value || '—') : date.toLocaleString('vi-VN');
}

function updateReturnProducts() {
    const orderId = document.getElementById('returnOrder').value;
    const order = customerOrders.find(item => item.id === orderId);
    const select = document.getElementById('returnProduct');
    select.replaceChildren();
    if (!order) {
        select.add(new Option('Chọn đơn hàng trước', ''));
        return;
    }
    order.items.forEach(item => {
        const option = new Option(`${item.name} · tối đa ${item.quantity}`, String(item.productId ?? item.id));
        option.dataset.quantity = item.quantity;
        select.add(option);
    });
    document.getElementById('returnQuantity').max = select.selectedOptions[0]?.dataset.quantity || 1;
}

async function loadCustomerReturns() {
    const account = SportApi.getSession();
    const signedIn = account?.role === 'customer';
    document.getElementById('returnSignIn').hidden = signedIn;
    document.getElementById('returnsWorkspace').hidden = !signedIn;
    if (!signedIn) return;
    try {
        const [orderResponse, returnResponse] = await Promise.all([SportApi.request('/my/orders'), SportApi.getMyReturns()]);
        customerOrders = (orderResponse.orders || []).filter(order => order.status === 'Đã hoàn tất'
            && Date.now() - new Date(order.completedAt || order.updatedAt || order.createdAt).getTime() <= 7 * 86400000);
        const orderSelect = document.getElementById('returnOrder');
        orderSelect.replaceChildren(new Option(customerOrders.length ? 'Chọn đơn hàng' : 'Không có đơn đủ điều kiện đổi trả', ''));
        customerOrders.forEach(order => orderSelect.add(new Option(`${order.id} · ${formatReturnDate(order.completedAt || order.createdAt)}`, order.id)));
        const requestedOrder = new URLSearchParams(location.search).get('order');
        if (customerOrders.some(order => order.id === requestedOrder)) orderSelect.value = requestedOrder;
        updateReturnProducts();
        const body = document.getElementById('returnRows');
        body.replaceChildren();
        (returnResponse.returns || []).forEach(item => {
            const row = document.createElement('tr');
            [item.id, item.orderId, `${item.productName} × ${item.quantity}`, formatReturnDate(item.createdAt), item.status].forEach(value => {
                const cell = document.createElement('td');
                cell.textContent = value;
                row.append(cell);
            });
            body.append(row);
        });
        document.getElementById('returnsEmpty').hidden = Boolean(body.children.length);
    } catch (error) {
        document.getElementById('returnMessage').textContent = error.message || 'Không tải được yêu cầu đổi trả.';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    loadCustomerReturns();
    document.getElementById('returnOrder').addEventListener('change', updateReturnProducts);
    document.getElementById('returnProduct').addEventListener('change', () => {
        document.getElementById('returnQuantity').max = document.getElementById('returnProduct').selectedOptions[0]?.dataset.quantity || 1;
    });
    document.getElementById('returnForm').addEventListener('submit', async event => {
        event.preventDefault();
        const orderId = document.getElementById('returnOrder').value;
        const productId = document.getElementById('returnProduct').value;
        const quantity = Number(document.getElementById('returnQuantity').value);
        const reason = document.getElementById('returnReason').value.trim();
        const message = document.getElementById('returnMessage');
        try {
            await SportApi.createReturn(orderId, { productId, quantity, reason });
            message.textContent = 'Đã gửi yêu cầu đổi trả.';
            message.classList.add('is-success');
            document.getElementById('returnReason').value = '';
            await loadCustomerReturns();
        } catch (error) {
            message.textContent = error.message || 'Không gửi được yêu cầu đổi trả.';
            message.classList.remove('is-success');
        }
    });
});
