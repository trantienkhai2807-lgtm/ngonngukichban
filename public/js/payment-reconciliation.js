function renderPaymentReconciliation(order) {
    const panel = document.getElementById('staffPaymentReconciliation');
    if (!panel || order.paymentMethod !== 'BANK') return;
    panel.hidden = false;
    panel.replaceChildren();

    const title = document.createElement('h2');
    title.textContent = 'Đối soát VietQR';
    const status = document.createElement('p');
    status.textContent = `Trạng thái thanh toán · ${order.payment?.status || 'Chờ chuyển khoản'}`;
    panel.append(title, status);
    if (order.payment?.status === 'Đã thanh toán' || order.status === 'Đã hủy') return;
    if (order.payment?.automatic) {
        const note = document.createElement('p');
        note.textContent = order.payment.delayed
            ? 'Kết nối đối soát đang chậm. Hệ thống sẽ tự kiểm tra lại.'
            : 'Hệ thống sẽ tự xác nhận khi nhận đủ tiền với đúng mã đơn.';
        panel.append(note);
        return;
    }

    const label = document.createElement('label');
    label.className = 'payment-reconcile-check';
    const checked = document.createElement('input');
    checked.type = 'checkbox';
    label.append(checked, document.createTextNode(' Tôi đã đối chiếu và xác nhận tiền đã vào tài khoản.'));
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn-primary';
    button.textContent = 'Xác nhận đã nhận tiền';
    button.disabled = true;
    const message = document.createElement('p');
    message.setAttribute('role', 'status');
    checked.addEventListener('change', () => { button.disabled = !checked.checked; });
    button.addEventListener('click', async () => {
        if (!checked.checked) return;
        button.disabled = true;
        message.textContent = '';
        try {
            const response = await SportApi.request(`/staff/orders/${encodeURIComponent(order.id)}/payment/confirm`, {
                method: 'POST', body: JSON.stringify({ reconciled: true })
            });
            renderPaymentReconciliation(response.order);
        } catch (error) {
            message.textContent = error.message || 'Không thể xác nhận thanh toán. Vui lòng thử lại.';
            button.disabled = !checked.checked;
        }
    });
    panel.append(label, button, message);
}
