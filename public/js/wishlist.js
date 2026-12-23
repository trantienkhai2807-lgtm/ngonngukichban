function getWishlist() {
    const ids = JSON.parse(localStorage.getItem('sportstoreWishlist') || '[]');
    if (!Array.isArray(ids)) throw new Error('Dữ liệu danh sách yêu thích không hợp lệ.');
    return ids.map(Number);
}

function toggleWishlist(id) {
    const ids = getWishlist();
    const next = ids.includes(Number(id)) ? ids.filter(item => item !== Number(id)) : [...ids, Number(id)];
    localStorage.setItem('sportstoreWishlist', JSON.stringify(next));
    updateWishlistButtons();
    renderWishlist();
}

function updateWishlistButtons() {
    const ids = getWishlist();
    document.querySelectorAll('[data-wishlist-id]').forEach(button => {
        const saved = ids.includes(Number(button.dataset.wishlistId));
        button.textContent = saved ? '♥' : '♡';
        button.title = 'Sản phẩm yêu thích';
        button.setAttribute('aria-label', 'Sản phẩm yêu thích');
        button.setAttribute('aria-pressed', String(saved));
    });
}

function renderWishlist() {
    const container = document.getElementById('wishlistItems');
    if (!container) return;
    const products = SportStore.readProducts().filter(product => getWishlist().includes(Number(product.id)));
    container.replaceChildren(...products.map(product => {
        const card = createProductCard(product);
        const addButton = document.createElement('button');
        addButton.type = 'button';
        addButton.textContent = '🛒';
        addButton.title = 'Thêm vào giỏ hàng';
        addButton.setAttribute('aria-label', `Thêm ${product.name} vào giỏ hàng`);
        addButton.addEventListener('click', () => addToCart(product.id, product.name, SportStore.getDiscountedPrice(product), 1, product.sizes[0] || ''));
        const actions = card.querySelector('.product-actions');
        actions.append(addButton);
        return card;
    }));
    const empty = document.getElementById('wishlistEmpty');
    if (empty) empty.hidden = products.length > 0;
}

document.addEventListener('DOMContentLoaded', () => {
    updateWishlistButtons();
    renderWishlist();
});
