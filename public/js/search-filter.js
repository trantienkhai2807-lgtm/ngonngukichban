function normalizeFilterText(value) {
    return String(value || '').toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

let catalogPage = 1;
const catalogPageSize = 12;

function renderProductPagination(total, pageCount) {
    const nav = document.getElementById('productPagination');
    if (!nav) return;
    nav.replaceChildren();
    nav.hidden = pageCount <= 1;
    if (nav.hidden) return;

    const addButton = (label, page, options = {}) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `pagination-button${options.current ? ' is-active' : ''}`;
        button.textContent = label;
        button.disabled = Boolean(options.disabled);
        button.setAttribute('aria-label', options.label || `Trang ${page}`);
        if (options.current) button.setAttribute('aria-current', 'page');
        button.addEventListener('click', () => {
            catalogPage = page;
            filterProducts(false);
        });
        nav.append(button);
    };

    addButton('Trước', Math.max(1, catalogPage - 1), { disabled: catalogPage === 1, label: 'Trang trước' });
    for (let page = 1; page <= pageCount; page += 1) {
        addButton(String(page), page, { current: page === catalogPage });
    }
    addButton('Sau', Math.min(pageCount, catalogPage + 1), { disabled: catalogPage === pageCount, label: 'Trang sau' });
    nav.setAttribute('aria-label', `Phân trang: ${total} sản phẩm, trang ${catalogPage} trên ${pageCount}`);
}

function filterProducts(resetPage = true) {
    const container = document.getElementById('productContainer');
    if (!container) return;
    if (resetPage) catalogPage = 1;

    const query = normalizeFilterText((document.getElementById('searchInput')?.value || '').trim());
    const selectedCategories = [...document.querySelectorAll('.category-filter:checked')].map(input => input.value);
    const priceRange = document.getElementById('priceFilter')?.value || 'all';
    const category = document.getElementById('categoryFilter')?.value || '';
    const brand = document.getElementById('brandFilter')?.value || '';
    const size = document.getElementById('sizeFilter')?.value || '';
    const availableOnly = document.getElementById('availableOnly')?.checked || false;
    const sort = document.getElementById('sortProducts')?.value || 'featured';
    const cards = [...container.querySelectorAll('.product-card')];
    const visible = [];

    cards.forEach(card => {
        const price = Number(card.dataset.price);
        const range = priceRange.split('-').map(Number);
        const withinPrice = priceRange === 'all'
            || (priceRange === '2000000+' ? price > 2000000 : price >= range[0] && price <= range[1]);
        const matches = normalizeFilterText(`${card.dataset.search || ''} ${card.textContent}`).includes(query)
            && (!category || normalizeFilterText(card.dataset.category) === normalizeFilterText(category))
            && (!brand || normalizeFilterText(card.dataset.brand) === normalizeFilterText(brand))
            && (!size || card.dataset.sizes.split(',').includes(size))
            && (selectedCategories.length === 0 || selectedCategories.some(value => normalizeFilterText(card.dataset.sport) === normalizeFilterText(value)))
            && (!availableOnly || (card.dataset.active === 'true' && Number(card.dataset.stock) > 0))
            && withinPrice;
        card.hidden = !matches;
        if (matches) visible.push(card);
    });

    visible.sort((first, second) => {
        if (sort === 'price-asc') return Number(first.dataset.price) - Number(second.dataset.price);
        if (sort === 'price-desc') return Number(second.dataset.price) - Number(first.dataset.price);
        if (sort === 'name') return first.querySelector('h3').textContent.localeCompare(second.querySelector('h3').textContent, 'vi');
        if (sort === 'newest') {
            const dateOf = card => {
                const value = String(card.dataset.date || '');
                const timestamp = /^\d{4}-\d{2}-\d{2}/.test(value) ? Date.parse(value) : NaN;
                return Number.isFinite(timestamp) ? timestamp : Number(value) || 0;
            };
            return dateOf(second) - dateOf(first);
        }
        return Number(first.dataset.featuredOrder) - Number(second.dataset.featuredOrder);
    });

    const pageCount = Math.ceil(visible.length / catalogPageSize);
    catalogPage = Math.max(1, Math.min(catalogPage, pageCount || 1));
    const firstIndex = (catalogPage - 1) * catalogPageSize;
    visible.forEach((card, index) => {
        card.hidden = index < firstIndex || index >= firstIndex + catalogPageSize;
        container.append(card);
    });

    const noResults = document.getElementById('noResults');
    if (noResults) noResults.hidden = visible.length > 0;
    const count = document.getElementById('resultsCount');
    if (count) count.textContent = `${visible.length} sản phẩm${pageCount > 1 ? ` · Trang ${catalogPage}/${pageCount}` : ''}`;
    renderProductPagination(visible.length, pageCount);

    const selectedCategory = document.getElementById('categoryFilter')?.value || '';
    document.querySelectorAll('[data-category-shortcut]').forEach(button => {
        const active = button.dataset.categoryShortcut === selectedCategory;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
    });
    const activeFilterCount = document.getElementById('activeFilterCount');
    if (activeFilterCount) {
        const activeFilters = [Boolean(query), selectedCategories.length > 0, Boolean(category), Boolean(brand), Boolean(size), priceRange !== 'all', availableOnly].filter(Boolean).length;
        activeFilterCount.hidden = activeFilters === 0;
        activeFilterCount.textContent = activeFilters ? `${activeFilters} đang lọc` : '';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const filterToggle = document.getElementById('mobileFilterToggle');
    const shopLayout = filterToggle?.closest('.shop-layout');
    filterToggle?.addEventListener('click', () => {
        const isOpen = shopLayout.classList.toggle('is-filters-open');
        filterToggle.setAttribute('aria-expanded', String(isOpen));
    });
    document.getElementById('searchInput')?.addEventListener('input', () => filterProducts());
    document.getElementById('priceFilter')?.addEventListener('change', () => filterProducts());
    document.getElementById('availableOnly')?.addEventListener('change', () => filterProducts());
    ['categoryFilter', 'brandFilter', 'sizeFilter', 'sortProducts'].forEach(id => document.getElementById(id)?.addEventListener('change', () => filterProducts()));
    document.querySelectorAll('.category-filter').forEach(input => input.addEventListener('change', () => filterProducts()));
    document.getElementById('resetFilters')?.addEventListener('click', () => {
        document.querySelectorAll('.category-filter').forEach(input => { input.checked = false; });
        ['categoryFilter', 'brandFilter', 'sizeFilter', 'sortProducts'].forEach(id => {
            const field = document.getElementById(id);
            if (field) field.selectedIndex = 0;
        });
        const price = document.getElementById('priceFilter');
        if (price) price.value = 'all';
        const availableOnly = document.getElementById('availableOnly');
        if (availableOnly) availableOnly.checked = false;
        const search = document.getElementById('searchInput');
        if (search) search.value = '';
        const url = new URL(location.href);
        ['q', 'category', 'brand', 'sport', 'sort'].forEach(key => url.searchParams.delete(key));
        history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
        filterProducts();
    });
    document.querySelectorAll('[data-search-suggestion]').forEach(button => button.addEventListener('click', () => {
        const search = document.getElementById('searchInput');
        if (search) {
            search.value = button.dataset.searchSuggestion;
            filterProducts();
            document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
        }
    }));
});
