function createProductImageFallback(name, category) {
    const fallback = document.createElement('div');
    fallback.className = 'product-image-fallback';
    fallback.setAttribute('aria-hidden', 'true');
    const mark = document.createElement('span');
    mark.className = 'fallback-mark';
    mark.textContent = 'S';
    const label = document.createElement('small');
    label.textContent = category || 'SportStore';
    const title = document.createElement('strong');
    title.textContent = name;
    fallback.append(mark, label, title);
    return fallback;
}

function getProductColorOptions(product) {
    return Array.isArray(product?.colors) && product.colors.length ? product.colors : ['Đen', 'Trắng', 'Xanh navy'];
}

function createProductCard(product) {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.dataset.productId = product.id;
    card.dataset.category = product.category;
    card.dataset.sport = product.sport;
    card.dataset.active = String(product.active !== false);
    card.dataset.stock = String(Number(product.stock) || 0);
    card.dataset.brand = product.brand;
    card.dataset.price = SportStore.getDiscountedPrice(product);
    card.dataset.sizes = (product.sizes || []).join(',');
    card.dataset.date = product.createdAt || product.updatedAt || product.id;
    card.dataset.search = [
        product.id, `SP-${String(product.id).padStart(3, '0')}`, product.name, product.category,
        product.sport, product.brand, product.description, product.specs
    ].filter(Boolean).join(' ');

    const detail = document.createElement('a');
    detail.className = 'product-card-link';
    detail.href = `/products/${encodeURIComponent(product.id)}`;
    detail.setAttribute('aria-label', `Xem chi tiết ${product.name}`);

    const imageWrap = document.createElement('div');
    imageWrap.className = 'product-image-wrap';
    const image = document.createElement('img');
    image.alt = product.name;
    image.loading = 'lazy';
    image.addEventListener('error', () => {
        if (product.imageFallback && image.dataset.fallbackAttempted !== 'true') {
            image.dataset.fallbackAttempted = 'true';
            image.src = product.imageFallback;
            return;
        }
        image.hidden = true;
        imageWrap.insertBefore(createProductImageFallback(product.name, product.category), imageWrap.firstChild);
    });
    image.src = product.image || '';
    const label = document.createElement('span');
    label.className = 'product-label';
    const currentPrice = SportStore.getDiscountedPrice(product);
    label.textContent = product.active === false ? 'Ngừng bán' : currentPrice < product.price ? 'Ưu đãi' : product.stock <= 5 ? 'Sắp hết hàng' : 'Chính hãng';
    const viewHint = document.createElement('span');
    viewHint.className = 'product-view-hint';
    viewHint.setAttribute('aria-hidden', 'true');
    viewHint.innerHTML = 'Xem chi tiết <span>↗</span>';
    imageWrap.append(image, label, viewHint);

    const info = document.createElement('div');
    info.className = 'product-info';
    const category = document.createElement('span');
    category.className = 'product-category';
    category.textContent = `${product.category} · ${product.brand}`;
    const title = document.createElement('h3');
    title.textContent = product.name;
    const ratingSummary = getProductRatingSummary(product);
    const rating = document.createElement('div');
    rating.className = 'rating';
    const ratingCount = document.createElement('span');
    renderRatingSummary(rating, ratingSummary, ratingCount);
    const bottom = document.createElement('div');
    bottom.className = 'product-bottom';
    const prices = document.createElement('div');
    prices.className = 'product-prices';
    const price = document.createElement('p');
    price.className = 'price';
    price.textContent = SportStore.currency(currentPrice);
    if (currentPrice < product.price) {
        const oldPrice = document.createElement('del');
        oldPrice.className = 'price-before-discount';
        oldPrice.textContent = SportStore.currency(product.price);
        prices.append(oldPrice);
        price.classList.add('price-after-discount');
    }
    prices.append(price);

    bottom.append(prices);
    info.append(category, title, rating, bottom);
    card.append(detail, imageWrap, info);
    return card;
}

function getWishlistIds() {
    const ids = JSON.parse(localStorage.getItem('sportstoreWishlist') || '[]');
    return Array.isArray(ids) ? ids.map(Number) : [];
}

function readReviews(productId) {
    const reviews = JSON.parse(localStorage.getItem(`sportstoreReviews-${productId}`) || '[]');
    return Array.isArray(reviews) ? reviews : [];
}

function getProductRatingSummary(productOrId) {
    const product = productOrId && typeof productOrId === 'object' ? productOrId : SportStore.getProduct(productOrId);
    const productId = product?.id ?? productOrId;
    const serverSummary = product?.reviewSummary;
    const reviews = readReviews(productId);
    if (serverSummary && Number.isFinite(Number(serverSummary.average)) && Number.isFinite(Number(serverSummary.count))) {
        const serverCount = Number(serverSummary.count);
        const localTotal = reviews.reduce((total, review) => total + Math.max(1, Math.min(5, Number(review.rating) || 0)), 0);
        const count = serverCount + reviews.length;
        return { count, average: count ? ((Number(serverSummary.average) * serverCount) + localTotal) / count : 0 };
    }
    // Stable sample scores keep the catalog populated before customer reviews arrive.
    const seed = String(productId).split('').reduce((value, character) => ((value * 31) + character.charCodeAt(0)) >>> 0, 7);
    const sampleCount = 18 + (seed % 90);
    const sampleAverage = 4.2 + ((seed % 8) / 10);
    const reviewTotal = reviews.reduce((total, review) => total + Math.max(1, Math.min(5, Number(review.rating) || 0)), 0);
    const count = sampleCount + reviews.length;
    const average = ((sampleAverage * sampleCount) + reviewTotal) / count;
    return { count, average };
}

function renderRatingSummary(element, summary, countElement) {
    if (!element) return;
    const roundedStars = Math.max(0, Math.min(5, Math.round(summary.average)));
    const stars = document.createElement('span');
    stars.className = 'rating-stars';
    stars.textContent = `${'★'.repeat(roundedStars)}${'☆'.repeat(5 - roundedStars)}`;
    stars.setAttribute('aria-label', `${summary.average.toFixed(1)} trên 5 sao`);
    const score = document.createElement('span');
    score.className = 'rating-score';
    score.textContent = summary.average.toFixed(1);
    element.replaceChildren(stars, score);
    if (countElement) {
        countElement.className = 'rating-count';
        countElement.textContent = `${summary.count} lượt đánh giá`;
        element.append(countElement);
    }
}

function updateDetailRatingSummary(productId) {
    const product = SportStore.getProduct(productId);
    if (!product) return;
    const summary = getProductRatingSummary(product);
    renderRatingSummary(document.querySelector('#detailInfo .rating'), summary);
    const count = document.getElementById('detailReviewCount');
    if (count) count.textContent = `${summary.average.toFixed(1)}/5 · ${summary.count} lượt đánh giá`;
}

function renderProductList(container, products) {
    if (!container) return;
    container.replaceChildren(...products.map((product, index) => {
        const card = createProductCard(product);
        card.dataset.featuredOrder = String(index);
        return card;
    }));
}

function renderCategoryQuickNav(products) {
    const nav = document.getElementById('categoryQuickNav');
    if (!nav) return;
    const categories = [...new Set(products.map(product => product.category).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b, 'vi'));
    const categoryFilter = document.getElementById('categoryFilter');
    const counts = new Map(categories.map(category => [category, products.filter(product => product.category === category).length]));
    const options = [{ value: '', label: 'Tất cả', count: products.length }, ...categories.map(category => ({
        value: category,
        label: category,
        count: counts.get(category)
    }))];
    nav.replaceChildren(...options.map(option => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'category-shortcut';
        button.dataset.categoryShortcut = option.value;
        button.setAttribute('aria-pressed', String((categoryFilter?.value || '') === option.value));
        button.setAttribute('aria-label', `${option.label}: ${option.count} sản phẩm`);
        const label = document.createElement('span');
        label.textContent = option.label;
        const count = document.createElement('small');
        count.textContent = String(option.count);
        button.append(label, count);
        button.addEventListener('click', () => {
            if (categoryFilter) categoryFilter.value = option.value;
            filterProducts();
        });
        return button;
    }));
}

function renderStorefront() {
    const products = SportStore.readProducts();
    renderProductList(document.getElementById('productContainer'), products);
    const sportFilterList = document.getElementById('sportFilterList');
    if (sportFilterList) {
        const selectedSports = new Set([...sportFilterList.querySelectorAll('.category-filter:checked')].map(input => input.value));
        const sports = [...new Set(products.map(product => product.sport).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi'));
        sportFilterList.replaceChildren(...sports.map(sport => {
            const label = document.createElement('label');
            const input = document.createElement('input');
            input.type = 'checkbox';
            input.className = 'category-filter';
            input.value = sport;
            input.checked = selectedSports.has(sport);
            input.addEventListener('change', filterProducts);
            label.append(input, document.createTextNode(` ${sport}`));
            return label;
        }));
    }
    const categories = [...new Set(products.map(product => product.category))];
    const brands = [...new Set(products.map(product => product.brand).filter(Boolean))];
    const sizes = [...new Set(products.flatMap(product => product.sizes || []))];
    [['categoryFilter', categories], ['brandFilter', brands], ['sizeFilter', sizes]].forEach(([id, values]) => {
        const select = document.getElementById(id);
        if (!select) return;
        const first = select.options[0];
        select.replaceChildren(first);
        values.sort((a, b) => a.localeCompare(b, 'vi')).forEach(value => {
            const option = document.createElement('option');
            option.value = value;
            option.textContent = value;
            select.append(option);
        });
    });
    const params = new URLSearchParams(location.search);
    const requestedCategory = params.get('category');
    if (requestedCategory && document.getElementById('categoryFilter')) {
        document.getElementById('categoryFilter').value = requestedCategory;
    }
    const requestedBrand = params.get('brand');
    if (requestedBrand && document.getElementById('brandFilter')) {
        document.getElementById('brandFilter').value = requestedBrand;
    }
    const searchInput = document.getElementById('searchInput');
    if (searchInput && params.has('q')) searchInput.value = params.get('q') || '';
    const requestedSort = params.get('sort');
    if (requestedSort && document.getElementById('sortProducts')) document.getElementById('sortProducts').value = requestedSort;
    const requestedSport = params.get('sport');
    if (requestedSport) {
        const sportCheckbox = [...document.querySelectorAll('.category-filter')]
            .find(input => input.value.toLocaleLowerCase('vi') === requestedSport.toLocaleLowerCase('vi'));
        if (sportCheckbox) sportCheckbox.checked = true;
    }
    renderCategoryQuickNav(products);
    if (document.getElementById('productContainer')) filterProducts();

    renderProductList(document.getElementById('homeFeatured'), products.slice(0, 4));
    renderProductList(document.getElementById('homeRecommended'), products.filter(product => !product.salePrice).slice(0, 4));
    const newArrivals = products.slice().sort((first, second) => {
        const dateOf = product => {
            const value = String(product.createdAt || '');
            const timestamp = /^\d{4}-\d{2}-\d{2}/.test(value) ? Date.parse(value) : NaN;
            return Number.isFinite(timestamp) ? timestamp : Number(product.id) || 0;
        };
        return dateOf(second) - dateOf(first);
    });
    renderProductList(document.getElementById('homeNewArrivals'), newArrivals.slice(0, 4));
    renderHomeBrands(products);
    loadProductHighlights();
    loadSmartRecommendations();
    renderHomePromotions();
    renderProductDetail();
}

function renderHomeBrands(products) {
    const rail = document.getElementById('homeBrandRail');
    if (!rail) return;
    const brands = [...new Set(products.map(product => String(product.brand || '').trim()).filter(Boolean))]
        .sort((first, second) => first.localeCompare(second, 'vi'))
        .slice(0, 12);
    rail.replaceChildren(...brands.map(brand => {
        const link = document.createElement('a');
        link.className = 'brand-chip';
        link.href = `/products?brand=${encodeURIComponent(brand)}`;
        link.textContent = brand;
        return link;
    }));
}

async function loadProductHighlights() {
    const bestSellers = document.getElementById('homeBestSellers');
    const newArrivals = document.getElementById('homeNewArrivals');
    if (!bestSellers || !window.SportApi?.getProductHighlights) return;
    try {
        const highlights = await SportApi.getProductHighlights();
        if (Array.isArray(highlights.bestSellers) && highlights.bestSellers.length) {
            renderProductList(bestSellers, highlights.bestSellers);
        } else {
            const emptyState = document.createElement('p');
            emptyState.className = 'section-empty';
            emptyState.textContent = 'Đơn hàng mới sẽ giúp cập nhật danh sách bán chạy.';
            bestSellers.replaceChildren(emptyState);
        }
        if (Array.isArray(highlights.newArrivals) && highlights.newArrivals.length) {
            renderProductList(newArrivals, highlights.newArrivals);
        }
    } catch (error) {
        console.warn('Không thể tải sản phẩm nổi bật:', error.message);
    }
}

function renderHomePromotions() {
    const container = document.getElementById('homePromotions');
    if (!container) return;
    const promos = SportStore.readPromotions().filter(SportStore.isPromotionAvailable);
    const products = SportStore.readProducts().filter(product => product.active !== false);
    const usedArtworkIds = new Set();
    container.replaceChildren();
    promos.forEach(promotion => {
        const card = document.createElement('article');
        card.className = `promotion-card${promotion.type === 'Flash Sale' ? ' flash-promotion' : ''}`;
        const artwork = products.find(product => promotion.productId && String(product.id) === String(promotion.productId))
            || products.find(product => promotion.category && String(product.category).toLocaleLowerCase('vi') === String(promotion.category).toLocaleLowerCase('vi'))
            || products.find(product => Number(product.salePrice) > 0 && !usedArtworkIds.has(String(product.id)))
            || products.find(product => !usedArtworkIds.has(String(product.id)))
            || products[0];
        if (artwork) usedArtworkIds.add(String(artwork.id));

        const copy = document.createElement('div');
        copy.className = 'promotion-copy';
        const type = document.createElement('span');
        type.className = 'promotion-kicker';
        type.textContent = promotion.type === 'Flash Sale' ? 'FLASH SALE · ƯU ĐÃI GIỜ VÀNG' : 'ƯU ĐÃI ĐẶC QUYỀN';
        const title = document.createElement('h3');
        title.textContent = promotion.name;
        const offer = document.createElement('div');
        offer.className = 'promotion-offer';
        const discount = document.createElement('strong');
        discount.textContent = `${Number(promotion.discount) || 0}%`;
        const offerLabel = document.createElement('span');
        offerLabel.textContent = 'GIẢM GIÁ';
        offer.append(discount, offerLabel);

        const note = document.createElement('p');
        note.className = 'promotion-note';
        const code = document.createElement('span');
        code.className = 'promotion-code';
        if (promotion.type === 'Flash Sale') {
            code.textContent = 'TỰ ĐỘNG ÁP DỤNG';
            note.textContent = promotion.category ? `Áp dụng cho ${promotion.category}.` : 'Ưu đãi tự động cho sản phẩm trong chương trình.';
        } else {
            code.textContent = promotion.code ? `MÃ ${promotion.code}` : 'VOUCHER THÀNH VIÊN';
            note.textContent = 'Nhập mã tại giỏ hàng để nhận ưu đãi.';
        }

        const details = document.createElement('div');
        details.className = 'promotion-details';
        details.append(code, note);
        if (promotion.endAt) {
            const expiry = document.createElement('small');
            expiry.className = 'promotion-expiry';
            expiry.textContent = `Đến ${new Date(promotion.endAt).toLocaleString('vi-VN')}`;
            details.append(expiry);
        }

        const cta = document.createElement('a');
        cta.className = 'promotion-cta';
        cta.href = artwork
            ? `/products/${encodeURIComponent(artwork.id)}`
            : promotion.category ? `/products?category=${encodeURIComponent(promotion.category)}` : '/products';
        cta.textContent = promotion.type === 'Flash Sale' ? 'Săn ưu đãi' : 'Khám phá ngay';
        const arrow = document.createElement('span');
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '→';
        cta.append(arrow);
        copy.append(type, title, offer, details, cta);

        const art = document.createElement('div');
        art.className = 'promotion-art';
        if (artwork) {
            const image = document.createElement('img');
            image.alt = artwork.name || promotion.name;
            image.loading = 'lazy';
            image.decoding = 'async';
            const imageId = Number.isInteger(Number(artwork.id)) && Number(artwork.id) > 0
                ? String(Number(artwork.id)).padStart(3, '0')
                : '001';
            const fallback = artwork.imageFallback || `/images/products/product-${imageId}.svg`;
            const source = typeof artwork.image === 'string' && (artwork.image.startsWith('/images/') || artwork.image.startsWith('https://'))
                ? artwork.image
                : fallback;
            image.addEventListener('error', () => {
                if (image.dataset.fallbackAttempted === 'true') {
                    image.hidden = true;
                    return;
                }
                image.dataset.fallbackAttempted = 'true';
                image.src = fallback;
            });
            image.src = source;
            art.append(image);
        }
        card.append(copy, art);
        container.append(card);
    });
    if (!promos.length) {
        const note = document.createElement('p');
        note.className = 'no-results';
        note.textContent = 'Hiện chưa có chương trình khuyến mãi.';
        container.append(note);
    }
    window.dispatchEvent(new CustomEvent('sportstore:banner-promo-update'));
}

function renderProductDetail() {
    const root = document.getElementById('detailInfo');
    if (!root) return;
    const id = decodeURIComponent(location.pathname.split('/').pop());
    const product = SportStore.getProduct(id);
    if (!product) {
        root.innerHTML = '<h1>Không tìm thấy sản phẩm</h1><a class="button" href="/products">Quay lại cửa hàng</a>';
        return;
    }
    trackCommerceEvent('product_view', { productId: product.id });
    document.title = `${product.name} — SportStore`;
    const image = document.getElementById('detailImage');
    image.alt = product.name;
    image.addEventListener('error', () => {
        if (product.imageFallback && image.dataset.fallbackAttempted !== 'true') {
            image.dataset.fallbackAttempted = 'true';
            image.src = product.imageFallback;
            return;
        }
        image.hidden = true;
        image.parentElement.insertBefore(createProductImageFallback(product.name, product.category), image);
    });
    image.src = product.image || '';
    document.getElementById('detailCategory').textContent = `${product.sport} · ${product.brand}`;
    document.getElementById('detailName').textContent = product.name;
    updateDetailRatingSummary(product.id);
    document.getElementById('detailDescription').textContent = product.description || 'Sản phẩm thể thao chất lượng, sẵn sàng đồng hành cùng mục tiêu tập luyện của bạn.';
    document.getElementById('detailBrand').textContent = product.brand;
    document.getElementById('detailCategoryName').textContent = product.category;
    document.getElementById('detailStock').textContent = Number(product.stock) > 0 ? `${product.stock} sản phẩm` : 'Tạm hết hàng';
    const stockNote = document.querySelector('.detail-stock-note');
    if (stockNote) stockNote.textContent = Number(product.stock) > 0 ? `Còn ${product.stock} sản phẩm · Giao nhanh toàn quốc` : 'Sản phẩm hiện tạm hết hàng.';
    const saleStatus = document.getElementById('detailSaleStatus');
    if (saleStatus && product.active === false) {
        saleStatus.hidden = false;
        saleStatus.textContent = 'Sản phẩm hiện đã ngừng bán.';
    }
    document.getElementById('detailSpecs').textContent = product.specs || 'Thông tin chi tiết đang được cập nhật.';
    const price = document.getElementById('detailPrice');
    const currentPrice = SportStore.getDiscountedPrice(product);
    price.replaceChildren();
    price.classList.toggle('has-discount', currentPrice < Number(product.price));
    if (currentPrice < Number(product.price)) {
        const oldPrice = document.createElement('del');
        oldPrice.className = 'detail-old-price';
        oldPrice.textContent = SportStore.currency(product.price);
        const newPrice = document.createElement('strong');
        newPrice.className = 'detail-current-price';
        newPrice.textContent = SportStore.currency(currentPrice);
        price.append(oldPrice, newPrice);
    } else {
        price.textContent = SportStore.currency(currentPrice);
    }
    document.getElementById('detailBreadcrumb').textContent = product.name;
    document.getElementById('detailProductCode').textContent = `SP-${String(product.id).padStart(3, '0')}`;
    const sizes = product.sizes?.length ? product.sizes : ['Tiêu chuẩn'];
    const colors = getProductColorOptions(product);
    const sizeOptions = document.getElementById('detailSizes');
    const colorOptions = document.getElementById('detailColors');
    const selectedSizeLabel = document.getElementById('selectedSizeLabel');
    const selectedColorLabel = document.getElementById('selectedColorLabel');
    let selectedSize = sizes[0];
    let selectedColor = colors[0];
    sizeOptions.replaceChildren();
    colorOptions.replaceChildren();
    sizes.forEach((value, index) => {
        const option = document.createElement('button');
        option.type = 'button';
        option.className = 'variant-option size-option';
        option.textContent = value;
        option.setAttribute('aria-pressed', String(index === 0));
        option.addEventListener('click', () => {
            selectedSize = value;
            selectedSizeLabel.textContent = value;
            sizeOptions.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button === option)));
        });
        sizeOptions.append(option);
    });
    colors.forEach((value, index) => {
        const option = document.createElement('button');
        option.type = 'button';
        option.className = 'variant-option color-option';
        option.textContent = value;
        option.setAttribute('aria-pressed', String(index === 0));
        const swatch = document.createElement('span');
        swatch.className = 'color-swatch';
        swatch.setAttribute('aria-hidden', 'true');
        swatch.style.setProperty('--swatch-color', ({ 'Đen': '#202522', 'Trắng': '#fff', 'Xanh navy': '#1e3654', 'Xanh dương': '#2e82b7', 'Đỏ': '#c84a43', 'Vàng': '#e5ba4d', 'Cam': '#e98232', 'Nâu': '#8a5638', 'Hồng': '#df8caf', 'Tím': '#76519a', 'Xanh lá': '#538455', 'Xám': '#a5aaa6' })[value] || '#888');
        option.prepend(swatch);
        option.addEventListener('click', () => {
            selectedColor = value;
            selectedColorLabel.textContent = value;
            colorOptions.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button === option)));
        });
        colorOptions.append(option);
    });
    selectedSizeLabel.textContent = selectedSize;
    selectedColorLabel.textContent = selectedColor;
    const quantityInput = document.getElementById('detailQuantity');
    quantityInput.max = Math.max(1, Number(product.stock));
    document.querySelectorAll('[data-quantity-step]').forEach(button => button.addEventListener('click', () => {
        const next = Number(quantityInput.value || 1) + Number(button.dataset.quantityStep);
        quantityInput.value = Math.max(1, Math.min(Number(quantityInput.max), next));
    }));
    const addButton = document.getElementById('detailAddToCart');
    const buyNowButton = document.getElementById('detailBuyNow');
    const unavailable = product.active === false || Number(product.stock) < 1;
    addButton.disabled = unavailable;
    if (buyNowButton) buyNowButton.disabled = unavailable;
    if (unavailable) {
        const unavailableLabel = product.active === false ? 'Ngừng bán' : 'Hết hàng';
        addButton.textContent = unavailableLabel;
        if (buyNowButton) buyNowButton.textContent = unavailableLabel;
        document.getElementById('detailQuantity').disabled = true;
        quantityInput.disabled = true;
        sizeOptions.querySelectorAll('button').forEach(button => { button.disabled = true; });
        colorOptions.querySelectorAll('button').forEach(button => { button.disabled = true; });
    }
    addButton.onclick = () => {
        const quantity = Number(quantityInput.value);
        addToCart(product.id, product.name, SportStore.getDiscountedPrice(product), quantity, selectedSize, selectedColor);
    };
    if (buyNowButton) buyNowButton.onclick = () => {
        const quantity = Number(quantityInput.value);
        const added = addToCart(product.id, product.name, SportStore.getDiscountedPrice(product), quantity, selectedSize, selectedColor);
        if (added) location.assign('/checkout');
    };
    const favorite = document.getElementById('detailWishlist');
    favorite.textContent = getWishlistIds().includes(Number(product.id)) ? '♥' : '♡';
    favorite.title = 'Sản phẩm yêu thích';
    favorite.setAttribute('aria-label', 'Sản phẩm yêu thích');
    favorite.onclick = () => {
        toggleWishlist(Number(product.id));
        favorite.textContent = getWishlistIds().includes(Number(product.id)) ? '♥' : '♡';
        favorite.setAttribute('aria-pressed', String(getWishlistIds().includes(Number(product.id))));
    };
    const related = document.getElementById('relatedProducts');
    if (related) {
        const catalog = SportStore.readProducts();
        const sameSport = catalog.filter(item => String(item.id) !== String(product.id) && item.sport === product.sport && item.active !== false).slice(0, 4);
        const recommendations = sameSport.length ? sameSport : catalog.filter(item => String(item.id) !== String(product.id) && item.active !== false).slice(0, 4);
        renderProductList(related, recommendations);
    }
}


async function loadSmartRecommendations() {
    const container = document.getElementById('homeRecommended');
    if (!container || !window.SportApi) return;
    try {
        const params = new URLSearchParams(location.search);
        const response = await SportApi.getRecommendations({
            sport: params.get('sport') || '',
            category: params.get('category') || '',
            query: localStorage.getItem('sportstoreLastSearch') || '',
            limit: 4
        });
        if (Array.isArray(response.products)) renderProductList(container, response.products);
        const status = document.getElementById('recommendationStatus');
        if (status) status.textContent = response.message || 'Gợi ý AI Hybrid kết hợp nội dung, hành vi mua sắm và độ phổ biến sản phẩm.';
    } catch (error) {
        console.warn('Không thể tải gợi ý sản phẩm:', error.message);
    }
}

window.addEventListener('sportstore:api-sync', () => {
    renderStorefront();
});
function setupProductNavigation() {
    const productSection = document.getElementById('products');
    if (!productSection) return;

    document.querySelectorAll('a[href="/products"], a[href="#products"]').forEach(link => {
        link.addEventListener('click', event => {
            const target = new URL(link.href, window.location.href);
            if (target.pathname !== window.location.pathname || target.search !== window.location.search) return;

            event.preventDefault();
            if (target.hash === '#products') {
                productSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

function setupHomeCategoryBanners() {
    document.querySelectorAll('.home-category-banner img[data-fallback]').forEach(image => {
        const useFallback = () => {
            const fallback = image.dataset.fallback;
            if (fallback && !image.src.endsWith(fallback)) {
                image.src = fallback;
                image.dataset.usingFallback = 'true';
            }
        };
        image.addEventListener('error', useFallback);
        if (image.complete && image.naturalWidth === 0) useFallback();
    });
}

document.addEventListener('DOMContentLoaded', () => {
    setupHomeCategoryBanners();
    renderStorefront();
    setupProductNavigation();
    document.getElementById('recommendationPreferences')?.addEventListener('submit', event => {
        event.preventDefault();
        loadSmartRecommendations();
    });
});


