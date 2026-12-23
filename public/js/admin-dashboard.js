let adminOrders = null;

function readAdminOrders() {
    return Array.isArray(adminOrders) ? adminOrders : SportStore.readOrders();
}

function isDemoRecommendationOrder(order) {
    return String(order?.id || '').startsWith('DEMO-REC-');
}

async function refreshAdminDashboardData() {
    try {
        const [ordersResponse, productsResponse] = await Promise.all([SportApi.getStaffOrders(), SportApi.getStaffProducts()]);
        adminOrders = ordersResponse.orders || [];
        SportStore.saveOrders(adminOrders);
        SportStore.saveProducts(productsResponse.products || []);
        updateDashboard();
        updateReports();
        renderAdminOrders();
    } catch (error) {
        console.warn('Không thể tải dữ liệu báo cáo từ máy chủ:', error.message);
    }
}

function parseOrderDate(value) {
    if (!value) return null;
    const isoDate = new Date(value);
    if (!Number.isNaN(isoDate.getTime())) return isoDate;
    const parts = String(value).split('/');
    if (parts.length === 3) return new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
    return null;
}

function getReportOrders() {
    const orders = readAdminOrders().filter(order => !isDemoRecommendationOrder(order) && order.status !== 'Đã hủy');
    const period = document.getElementById('reportPeriod')?.value || 'all';
    if (period === 'all') return orders;
    const cutoff = Date.now() - Number(period) * 86400000;
    return orders.filter(order => {
        const date = parseOrderDate(order.createdAt);
        return date && date.getTime() >= cutoff;
    });
}

function updateDashboard() {
    const orders = readAdminOrders().filter(order => !isDemoRecommendationOrder(order));
    const activeOrders = orders.filter(order => order.status !== 'Đã hủy');
    const products = SportStore.readProducts();
    const setText = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    };
    setText('dashboardRevenue', SportStore.currency(activeOrders.reduce((sum, order) => sum + Number(order.total), 0)));
    setText('dashboardOrders', String(orders.length));
    setText('dashboardPending', `${orders.filter(order => ['Đã tiếp nhận', 'Chờ xác nhận', 'Đã xác nhận'].includes(order.status)).length} đơn cần xử lý`);
    setText('dashboardLowStock', String(products.filter(product => product.active !== false && Number(product.stock) <= 5).length));

    const sold = new Map();
    activeOrders.forEach(order => order.items.forEach(item => {
        const id = String(item.productId ?? item.id);
        sold.set(id, (sold.get(id) || 0) + Number(item.quantity));
    }));
    const top = document.getElementById('dashboardTopProducts');
    if (top) {
        top.replaceChildren();
        [...sold.entries()].sort((first, second) => second[1] - first[1]).slice(0, 3).forEach(([id, quantity]) => {
            const product = products.find(item => String(item.id) === id);
            if (!product) return;
            const card = document.createElement('article');
            card.className = 'top-product';
            const name = document.createElement('strong');
            name.textContent = product.name;
            const info = document.createElement('span');
            info.textContent = `${product.category} · Đã bán`;
            const total = document.createElement('b');
            total.textContent = String(quantity);
            card.append(name, info, total);
            top.append(card);
        });
        if (!top.children.length) top.innerHTML = '<p class="empty-note">Chưa có đơn hàng hoàn tất hoặc đang xử lý.</p>';
    }

    const recent = document.getElementById('dashboardRecentOrders');
    if (recent) {
        recent.replaceChildren();
        orders.slice().reverse().slice(0, 5).forEach(order => {
            const row = document.createElement('tr');
            const values = [order.id, order.name || 'Khách hàng', parseOrderDate(order.createdAt)?.toLocaleDateString('vi-VN') || order.createdAt, order.status];
            values.forEach((value, index) => {
                const cell = document.createElement('td');
                if (index === 0) {
                    const link = document.createElement('a');
                    link.href = `/admin/order-detail?id=${encodeURIComponent(order.id)}`;
                    link.textContent = value;
                    cell.append(link);
                } else if (index === 3) {
                    const badge = document.createElement('span');
                    badge.className = `badge ${value === 'Đã hủy' ? 'low-stock' : 'in-stock'}`;
                    badge.textContent = value;
                    cell.append(badge);
                } else cell.textContent = value;
                row.append(cell);
            });
            recent.append(row);
        });
    }
}

function drawRevenueChart() {
    const canvas = document.getElementById('revenueChart');
    if (!canvas) return;
    const context = canvas.getContext('2d');
    const width = canvas.clientWidth;
    const height = 260;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.height = `${height}px`;
    context.scale(ratio, ratio);
    context.clearRect(0, 0, width, height);
    const period = document.getElementById('reportPeriod')?.value || 'all';
    const buckets = new Map();
    getReportOrders().forEach(order => {
        const date = parseOrderDate(order.createdAt);
        if (!date) return;
        const key = period === '7' || period === '30' ? date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }) : date.toLocaleDateString('vi-VN', { month: '2-digit', year: '2-digit' });
        buckets.set(key, (buckets.get(key) || 0) + Number(order.total));
    });
    const entries = [...buckets.entries()].slice(-8);
    const max = Math.max(1, ...entries.map(([, total]) => total));
    const padding = { top: 20, right: 12, bottom: 36, left: 12 };
    const chartWidth = Math.max(0, width - padding.left - padding.right);
    const chartHeight = height - padding.top - padding.bottom;
    context.strokeStyle = '#e8eee9';
    for (let index = 0; index < 4; index += 1) {
        const y = padding.top + chartHeight * index / 3;
        context.beginPath();
        context.moveTo(padding.left, y);
        context.lineTo(width - padding.right, y);
        context.stroke();
    }
    if (!entries.length) {
        context.fillStyle = '#78857d';
        context.font = '12px sans-serif';
        context.textAlign = 'center';
        context.fillText('Đơn hàng sẽ hiển thị tại đây sau khi được đặt.', width / 2, height / 2);
        return;
    }
    const slot = chartWidth / entries.length;
    entries.forEach(([label, total], index) => {
        const barHeight = Math.max(3, chartHeight * total / max);
        const barWidth = slot * .38;
        const x = padding.left + index * slot + (slot - barWidth) / 2;
        const y = padding.top + chartHeight - barHeight;
        context.fillStyle = '#146b4a';
        context.beginPath();
        context.roundRect(x, y, barWidth, barHeight, 5);
        context.fill();
        context.fillStyle = '#78857d';
        context.font = '10px sans-serif';
        context.textAlign = 'center';
        context.fillText(label, padding.left + index * slot + slot / 2, height - 12);
    });
}

function updateReports() {
    if (!document.getElementById('reportRevenue')) return;
    const orders = getReportOrders();
    const products = SportStore.readProducts();
    const revenue = orders.reduce((sum, order) => sum + Number(order.total), 0);
    const units = orders.reduce((sum, order) => sum + order.items.reduce((quantity, item) => quantity + Number(item.quantity), 0), 0);
    const promoUses = orders.filter(order => order.voucherCode).length;
    document.getElementById('reportRevenue').textContent = SportStore.currency(revenue);
    document.getElementById('reportUnits').textContent = String(units);
    document.getElementById('reportOrderCount').textContent = `${orders.length} đơn hàng`;
    document.getElementById('reportPromoCount').textContent = String(promoUses);
    const categoryTotals = new Map();
    orders.forEach(order => order.items.forEach(item => {
        const product = products.find(candidate => String(candidate.id) === String(item.productId ?? item.id));
        if (!product) return;
        const current = categoryTotals.get(product.category) || { quantity: 0, revenue: 0 };
        current.quantity += Number(item.quantity);
        current.revenue += Number(item.price) * Number(item.quantity);
        categoryTotals.set(product.category, current);
    }));
    const body = document.getElementById('reportCategoryRows');
    if (body) {
        body.replaceChildren();
        [...categoryTotals.entries()].forEach(([category, values]) => {
            const row = document.createElement('tr');
            const share = revenue ? `${Math.round(values.revenue * 100 / revenue)}%` : '0%';
            [category, String(values.quantity), SportStore.currency(values.revenue), share].forEach(value => {
                const cell = document.createElement('td');
                cell.textContent = value;
                row.append(cell);
            });
            body.append(row);
        });
    }
    drawRevenueChart();
}

async function loadCommerceAnalytics() {
    const status = document.getElementById('commerceAnalyticsStatus');
    const rows = document.getElementById('commerceTopProducts');
    if (!status || !window.SportApi) return;
    const selected = document.getElementById('reportPeriod')?.value || '30';
    const days = selected === 'all' ? 90 : Number(selected);
    status.textContent = 'Đang tải số liệu phân tích…';
    try {
        const data = await SportApi.getCommerceAnalytics(days);
        const set = (id, value) => { const element = document.getElementById(id); if (element) element.textContent = value; };
        set('commerceAnalyticsPeriod', `Số liệu ${data.periodDays} ngày gần nhất · Cập nhật theo đơn hàng và sự kiện mới`);
        set('commerceConversion', `${Number(data.funnel?.conversionRate || 0).toLocaleString('vi-VN')}%`);
        set('commerceFunnelBase', `${Number(data.funnel?.convertedSessions || 0)} / ${Number(data.funnel?.cartSessions || 0)} phiên có thêm sản phẩm đã đặt đơn`);
        set('commerceAbandonment', `${Number(data.funnel?.abandonmentRate || 0).toLocaleString('vi-VN')}%`);
        set('commerceAov', SportStore.currency(data.averageOrderValue || 0));
        set('commerceOrderCount', `${Number(data.orders || 0)} đơn hàng không bị hủy`);
        set('commerceRepeatRate', `${Number(data.repeatPurchaseRate || 0).toLocaleString('vi-VN')}%`);
        set('commerceRepeatCount', `${Number(data.repeatBuyerCount || 0)} / ${Number(data.knownBuyerCount || 0)} khách đã mua`);
        set('commerceCustomers', Number(data.registeredCustomers || 0).toLocaleString('vi-VN'));
        set('commerceSavedCarts', Number(data.savedCarts || 0).toLocaleString('vi-VN'));
        rows?.replaceChildren();
        (data.topProducts || []).forEach(product => {
            const row = document.createElement('tr');
            [product.name, String(product.cartAdds || 0), String(product.unitsSold || 0)].forEach(value => {
                const cell = document.createElement('td');
                cell.textContent = value;
                row.append(cell);
            });
            rows?.append(row);
        });
        const empty = document.getElementById('commerceProductsEmpty');
        if (empty) empty.hidden = Boolean(data.topProducts?.length);
        status.textContent = '';
    } catch (error) {
        status.textContent = error.message || 'Không tải được báo cáo phân tích.';
        document.getElementById('commerceProductsEmpty')?.removeAttribute('hidden');
    }
}

async function updateAdminOrderStatus(orderId, status) {
    const orders = readAdminOrders();
    const order = orders.find(item => item.id === orderId);
    const allowed = {
        'Đã tiếp nhận': ['Chờ xác nhận', 'Đã xác nhận', 'Đã hủy'],
        'Chờ xác nhận': ['Đã xác nhận', 'Đã hủy'],
        'Đã xác nhận': ['Đang giao hàng', 'Đã hủy'],
        'Đang giao hàng': ['Đã hoàn tất']
    };
    if (!order || !allowed[order.status]?.includes(status)) {
        renderAdminOrders();
        return;
    }
    try {
        const response = await SportApi.updateStaffOrder(orderId, status);
        adminOrders = orders.map(item => item.id === orderId ? response.order : item);
        await refreshAdminDashboardData();
    } catch (error) {
        window.alert(error.message || 'Không thể cập nhật trạng thái đơn hàng.');
        renderAdminOrders();
    }
}

function renderAdminOrders() {
    const body = document.getElementById('adminOrderRows');
    if (!body) return;
    const query = (document.getElementById('orderSearch')?.value || '').trim().toLocaleLowerCase('vi');
    const orders = readAdminOrders().filter(order => `${order.id} ${order.name} ${order.customerEmail}`.toLocaleLowerCase('vi').includes(query));
    body.replaceChildren();
    orders.slice().reverse().forEach(order => {
        const row = document.createElement('tr');
        const values = [
            order.id, `${order.name || 'Khách hàng'} · ${order.phone || order.customerEmail || ''}`,
            order.items.map(item => `${item.name}${[item.color, item.size].filter(Boolean).length ? ` · ${[item.color, item.size].filter(Boolean).join(' · ')}` : ''} × ${item.quantity}`).join(', '),
            SportStore.currency(order.total), parseOrderDate(order.createdAt)?.toLocaleDateString('vi-VN') || order.createdAt
        ];
        values.forEach(value => {
            const cell = document.createElement('td');
            cell.textContent = value;
            row.append(cell);
        });
        const statusCell = document.createElement('td');
        const select = document.createElement('select');
        ['Đã tiếp nhận', 'Chờ xác nhận', 'Đã xác nhận', 'Đang giao hàng', 'Đã hoàn tất', 'Đã hủy'].forEach(status => {
            const option = document.createElement('option');
            option.value = status;
            option.textContent = status;
            option.selected = order.status === status;
            select.append(option);
        });
        select.disabled = ['Đã hoàn tất', 'Đã hủy'].includes(order.status);
        select.addEventListener('change', () => updateAdminOrderStatus(order.id, select.value));
        statusCell.append(select);
        const actionCell = document.createElement('td');
        const link = document.createElement('a');
        link.className = 'detail-link';
        link.href = `/admin/order-detail?id=${encodeURIComponent(order.id)}`;
        link.textContent = 'Chi tiết';
        actionCell.append(link);
        row.append(statusCell, actionCell);
        body.append(row);
    });
    const empty = document.getElementById('ordersEmpty');
    if (empty) empty.hidden = orders.length > 0;
}

function exportReport() {
    const orders = getReportOrders();
    const lines = [['Mã đơn', 'Khách hàng', 'Email', 'Ngày đặt', 'Trạng thái', 'Voucher', 'Tổng tiền']];
    orders.forEach(order => lines.push([order.id, order.name, order.customerEmail, order.createdAt, order.status, order.voucherCode, order.total]));
    const csv = `\uFEFF${lines.map(row => row.map(value => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',')).join('\r\n')}`;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    link.download = 'sportstore-report.csv';
    link.click();
    URL.revokeObjectURL(link.href);
}

document.addEventListener('DOMContentLoaded', () => {
    updateDashboard();
    updateReports();
    renderAdminOrders();
    refreshAdminDashboardData();
    document.getElementById('reportPeriod')?.addEventListener('change', updateReports);
    document.getElementById('exportReport')?.addEventListener('click', exportReport);
    document.getElementById('reportPeriod')?.addEventListener('change', loadCommerceAnalytics);
    window.addEventListener('resize', drawRevenueChart);
    document.getElementById('orderSearch')?.addEventListener('input', renderAdminOrders);
    window.addEventListener('storage', () => {
        updateDashboard();
        updateReports();
        renderAdminOrders();
    });
    window.addEventListener('sportstore:data-change', () => {
        updateDashboard();
        updateReports();
    });
    loadCommerceAnalytics();
});
