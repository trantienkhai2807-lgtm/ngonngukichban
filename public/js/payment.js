(function () {
    const REVIEW = 'Chờ đối soát';
    const PAID = 'Đã thanh toán';
    let relatedProducts = [];
    let resultLoaded = false;

    const element = id => document.getElementById(id);
    const money = value => `${Number(value || 0).toLocaleString('vi-VN')}đ`;
    const paymentUrl = (path, id) => `${path}?order=${encodeURIComponent(id)}`;

    function showError(message) {
        const error = element('paymentError');
        error.textContent = message;
        error.hidden = false;
        element('paymentSupportLink').hidden = false;
    }

    function renderRelated() {
        const section = element('paymentRelated');
        if (!section || !resultLoaded) return;
        section.hidden = false;
        element('paymentRelatedEmpty').hidden = relatedProducts.length > 0;
        renderProductList(element('paymentRelatedProducts'), relatedProducts);
    }

    function showOrderLink(id) {
        const link = element('paymentOrderLink');
        link.href = `/order-detail?id=${encodeURIComponent(id)}`;
        link.hidden = false;
    }

    function renderCodConfirmation(order) {
        if (order.status === 'Đã hủy') {
            element('paymentTitle').textContent = 'Đơn hàng đã hủy';
            element('paymentDescription').textContent = 'Bạn có thể liên hệ SportStore nếu cần hỗ trợ về đơn hàng này.';
            element('paymentSupportLink').hidden = false;
            return;
        }
        element('paymentOrderId').textContent = order.id;
        element('paymentTotal').textContent = money(order.total);
        element('paymentStatus').textContent = order.status;
        element('paymentTitle').textContent = 'Bạn đã đặt hàng thành công!';
        element('paymentDescription').textContent = order.status === 'Đã hoàn tất'
            ? 'Đơn hàng đã hoàn tất. Cảm ơn bạn đã mua sắm tại SportStore!'
            : 'Cảm ơn bạn đã mua sắm tại SportStore. Bạn sẽ thanh toán cho người giao hàng khi nhận hàng.';
        element('orderSuccessMark').hidden = false;
        element('paymentContent').hidden = false;
        if (order.canViewDetails) showOrderLink(order.id);
        resultLoaded = true;
        renderRelated();
    }

    function renderWaitingState(payment) {
        const notify = element('paymentNotify');
        if (notify) notify.hidden = payment.automatic || payment.delayed;
        const help = element('paymentHelp');
        help.hidden = false;
        if (payment.delayed) {
            help.textContent = 'Việc xác nhận giao dịch đang chậm. Nếu đã chuyển tiền, vui lòng không chuyển lại. Bạn có thể liên hệ SportStore và cung cấp mã đơn để được hỗ trợ.';
        } else if (payment.automatic) {
            help.textContent = 'Sau khi chuyển khoản, bạn chỉ cần quay lại trang này. Kết quả sẽ tự hiển thị khi SportStore nhận được tiền.';
        } else {
            help.textContent = notify
                ? 'Sau khi chuyển tiền, hãy bấm “Tôi đã chuyển khoản” để cửa hàng kiểm tra giao dịch.'
                : 'Trang này sẽ tự cập nhật khi nhân viên kiểm tra xong giao dịch.';
        }
        element('paymentSupportLink').hidden = !payment.delayed && element('paymentError').hidden;
    }

    function renderPayment(payment, step) {
        if (payment.orderStatus === 'Đã hủy') {
            resultLoaded = false;
            element('paymentError').hidden = true;
            element('paymentContent').hidden = true;
            if (element('paymentRelated')) element('paymentRelated').hidden = true;
            element('paymentTitle').textContent = 'Đơn hàng đã hủy';
            element('paymentDescription').textContent = 'Vui lòng liên hệ SportStore nếu bạn đã chuyển khoản cho đơn này.';
            element('paymentSupportLink').hidden = false;
            return;
        }
        if (step === 'payment' && [REVIEW, PAID].includes(payment.status)) {
            location.replace(paymentUrl('/payment-result', payment.orderId));
            return;
        }
        if (step === 'result' && ![REVIEW, PAID].includes(payment.status)) {
            location.replace(paymentUrl('/payment', payment.orderId));
            return;
        }
        element('paymentContent').hidden = false;
        element('paymentOrderId').textContent = payment.orderId;
        element('paymentTotal').textContent = money(payment.total);
        element('paymentStatus').textContent = payment.status;
        const paid = payment.status === PAID;
        element('paymentStatus').classList.toggle('payment-pending', !paid);
        element('paymentRefresh').hidden = paid;
        element('paymentHelp').hidden = paid;
        element('paymentRefreshMessage').hidden = true;
        element('paymentSupportLink').hidden = true;

        if (step === 'result') {
            resultLoaded = true;
            element('paymentTitle').textContent = paid ? 'Thanh toán thành công' : 'Đang xác nhận thanh toán';
            element('paymentDescription').textContent = paid
                ? 'SportStore đã nhận được tiền cho đơn hàng của bạn. Cảm ơn bạn đã mua sắm!'
                : 'SportStore đã nhận thông báo chuyển khoản của bạn. Vui lòng không chuyển tiền lần nữa.';
            if (window.SportApi.getSession()?.role === 'customer') showOrderLink(payment.orderId);
            renderRelated();
        } else {
            renderTransferDetails(payment);
        }
        if (!paid) {
            renderWaitingState(payment);
            enableStatusRefresh(payment, step);
        }
    }

    function renderTransferDetails(payment) {
        element('paymentDescription').textContent = 'Quét mã bằng ứng dụng ngân hàng. Giữ nguyên số tiền và nội dung chuyển khoản để cửa hàng xác định đúng đơn.';
        const image = element('paymentQrImage');
        const button = element('paymentNotify');
        const hasQr = typeof payment.qrUrl === 'string' && /^https:\/\//i.test(payment.qrUrl);
        const account = [payment.bank, payment.accountNo, payment.accountName].filter(Boolean).join(' · ');
        const hasDetails = payment.accountNo && payment.bank && payment.transferMemo;
        function unavailable() {
            image.hidden = true;
            button.disabled = !hasDetails;
            showError(hasDetails
                ? 'Không tải được mã QR. Bạn có thể chuyển khoản theo thông tin bên dưới.'
                : 'Thiếu thông tin chuyển khoản. Vui lòng liên hệ SportStore trước khi thanh toán.');
        }
        if (hasQr) {
            image.onerror = unavailable;
            image.src = payment.qrUrl;
            image.hidden = false;
        } else unavailable();
        element('paymentAccount').textContent = account || 'Chưa có thông tin';
        element('paymentTransferMemo').textContent = payment.transferMemo || 'Chưa có thông tin';
        button.addEventListener('click', async () => {
            if (button.hidden || button.disabled) return;
            button.disabled = true;
            element('paymentError').hidden = true;
            try {
                await window.SportApi.request(`/orders/${encodeURIComponent(payment.orderId)}/payment-notification`, { method: 'POST' });
                location.replace(paymentUrl('/payment-result', payment.orderId));
            } catch (error) {
                showError(error.message || 'Không gửi được thông báo. Vui lòng thử lại.');
                button.disabled = false;
            }
        });
    }

    function enableStatusRefresh(payment, step) {
        const button = element('paymentRefresh');
        const message = element('paymentRefreshMessage');
        let timer;
        let checking = false;
        let stopped = false;
        function schedule() {
            clearTimeout(timer);
            if (stopped || document.hidden) return;
            timer = setTimeout(refresh, payment.automatic || payment.delayed ? 3500 : 30000);
        }
        function resume() {
            if (document.hidden) clearTimeout(timer);
            else refresh();
        }
        function stop() {
            stopped = true;
            clearTimeout(timer);
            document.removeEventListener('visibilitychange', resume);
            window.removeEventListener('pageshow', resume);
            window.removeEventListener('online', resume);
        }
        async function refresh(manual = false) {
            if (stopped || checking || document.hidden) return;
            clearTimeout(timer);
            checking = true;
            button.disabled = true;
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 10000);
            try {
                const { payment: next } = await window.SportApi.request(
                    `/orders/${encodeURIComponent(payment.orderId)}/payment-status`, { signal: controller.signal }
                );
                if (next.orderId !== payment.orderId || !next.status) throw new Error();
                if (next.status !== payment.status || next.orderStatus === 'Đã hủy') {
                    stop();
                    renderPayment({ ...payment, ...next }, step);
                    return;
                }
                if (next.automatic !== payment.automatic || next.delayed !== payment.delayed) {
                    payment = { ...payment, ...next };
                    renderWaitingState(payment);
                }
                message.hidden = !manual;
                if (manual) {
                    message.textContent = 'Giao dịch chưa được xác nhận. Nếu đã chuyển khoản, vui lòng đợi và không chuyển lại.';
                }
            } catch {
                message.textContent = 'Tạm thời chưa kiểm tra được giao dịch. Trang sẽ tự thử lại. Nếu đã chuyển khoản, vui lòng không chuyển lại.';
                message.hidden = false;
            } finally {
                clearTimeout(timeout);
                checking = false;
                button.disabled = false;
                schedule();
            }
        }
        button.onclick = () => refresh(true);
        document.addEventListener('visibilitychange', resume);
        window.addEventListener('pageshow', resume);
        window.addEventListener('online', resume);
        schedule();
    }

    document.addEventListener('DOMContentLoaded', async () => {
        const flow = document.querySelector('.payment-flow');
        if (!flow) return;
        const isCod = flow.dataset.paymentStep === 'cod';
        const id = new URLSearchParams(location.search).get('order') || '';
        if (!id) {
            showError('Thiếu mã đơn hàng.');
            element('paymentDescription').textContent = '';
            return;
        }
        try {
            const endpoint = isCod ? 'confirmation' : 'payment';
            const response = await window.SportApi.request(`/orders/${encodeURIComponent(id)}/${endpoint}`);
            relatedProducts = Array.isArray(response.relatedProducts) ? response.relatedProducts : [];
            if (isCod) return renderCodConfirmation(response.order);
            renderPayment(response.payment, flow.dataset.paymentStep);
        } catch (error) {
            element('paymentDescription').textContent = isCod ? 'Không thể mở thông tin đơn hàng.' : 'Không thể mở thông tin thanh toán.';
            showError(error.message || 'Vui lòng tải lại trang hoặc liên hệ SportStore.');
        }
    });
    window.addEventListener('sportstore:api-sync', renderRelated);
}());
