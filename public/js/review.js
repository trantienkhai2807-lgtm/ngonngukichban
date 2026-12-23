document.addEventListener('DOMContentLoaded', () => {
    const submit = document.getElementById('submitReview');
    if (!submit) return;
    const productId = decodeURIComponent(location.pathname.split('/').pop());
    const legacyKey = `sportstoreReviews-${productId}`;
    const list = document.getElementById('reviewsList');
    let serverReviews = [];

    function readLegacyReviews() {
        try {
            const parsed = JSON.parse(localStorage.getItem(legacyKey) || '[]');
            return Array.isArray(parsed) ? parsed : [];
        } catch (_) { return []; }
    }

    function appendReview(review, legacy = false) {
        const item = document.createElement('div');
        item.className = `review-item${legacy ? ' review-item-legacy' : ''}`;
        const author = document.createElement('strong');
        author.textContent = review.name || 'Khách hàng';
        const rating = Math.max(1, Math.min(5, Number(review.rating) || 1));
        const stars = document.createElement('span');
        stars.className = 'rating';
        stars.textContent = `${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}`;
        const text = document.createElement('p');
        text.textContent = review.comment || '';
        item.append(author, document.createTextNode(' '), stars, text);
        list.append(item);
    }

    async function loadReviews() {
        list.replaceChildren();
        try {
            if (window.SportApi) {
                const response = await SportApi.getProductReviews(productId);
                serverReviews = Array.isArray(response.reviews) ? response.reviews : [];
            }
        } catch (error) {
            console.warn('Không thể tải đánh giá từ máy chủ:', error.message);
        }
        serverReviews.forEach(review => appendReview(review));
        readLegacyReviews().forEach(review => appendReview(review, true));
        window.updateDetailRatingSummary?.(productId);
    }

    loadReviews();
    submit.addEventListener('click', async () => {
        const commentField = document.getElementById('reviewComment');
        const comment = commentField.value.trim();
        if (!comment) {
            alert('Vui lòng nhập nội dung nhận xét!');
            return;
        }
        const account = window.SportApi?.getSession?.();
        if (!account || account.role !== 'customer') {
            alert('Vui lòng đăng nhập bằng tài khoản khách hàng để gửi đánh giá.');
            return;
        }
        if (!window.SportApi) {
            alert('Chưa kết nối được máy chủ. Vui lòng tải lại trang rồi thử lại.');
            return;
        }

        submit.disabled = true;
        try {
            await SportApi.createProductReview(productId, {
                rating: Number(document.getElementById('reviewRating').value),
                comment
            });
            commentField.value = '';
            await SportApi.refreshCatalog();
            await loadReviews();
        } catch (error) {
            alert(error.message || 'Không thể gửi đánh giá. Vui lòng thử lại.');
        } finally {
            submit.disabled = false;
        }
    });
});
