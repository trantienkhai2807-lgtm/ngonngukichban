let backendOrders = [];
const selectedProductIds = new Set();
let currentProductPage = 1;
let productDetailSelection = null;
const PRODUCT_PAGE_SIZE_KEY = 'sportstore.admin.products.pageSize';
const PRODUCT_COLUMN_KEY = 'sportstore.admin.products.columns';

function productPageSize() {
    const value = Number(document.getElementById('productsPerPage')?.value || 12);
    return [10, 12, 15].includes(value) ? value : 12;
}

function productSearchResults() {
    const query = (document.getElementById('productSearch')?.value || '').trim().toLocaleLowerCase('vi');
    const lowStockOnly = document.getElementById('lowStockOnly')?.checked || false;
    return SportStore.readProducts().filter(product => {
        const searchable = [product.id, `SP-${String(product.id).padStart(3, '0')}`, product.name,
            product.category, product.brand, product.sport, product.description, product.specs]
            .filter(Boolean).join(' ').toLocaleLowerCase('vi');
        return (!lowStockOnly || Number(product.stock) <= 5) && searchable.includes(query);
    });
}

function formatProductDate(value) {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('vi-VN');
}

function addProductAction(container, label, className, handler) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = label;
    button.addEventListener('click', handler);
    container.append(button);
    return button;
}

function updateProductSelectionUI(visibleIds = []) {
    for (const id of [...selectedProductIds]) {
        if (!SportStore.getProduct(id)) selectedProductIds.delete(id);
    }
    const toolbar = document.getElementById('bulkProductToolbar');
    const count = document.getElementById('selectedProductCount');
    if (toolbar) toolbar.hidden = selectedProductIds.size === 0;
    if (count) count.textContent = `${selectedProductIds.size} sản phẩm được chọn`;
    const selectAll = document.getElementById('selectVisibleProducts');
    if (selectAll) {
        const selectedVisible = visibleIds.filter(id => selectedProductIds.has(String(id))).length;
        selectAll.checked = visibleIds.length > 0 && selectedVisible === visibleIds.length;
        selectAll.indeterminate = selectedVisible > 0 && selectedVisible < visibleIds.length;
    }
}

function applyProductColumnSettings() {
    const saved = JSON.parse(localStorage.getItem(PRODUCT_COLUMN_KEY) || '{}');
    document.querySelectorAll('[data-column-toggle]').forEach(input => {
        const key = input.dataset.columnToggle;
        if (Object.hasOwn(saved, key)) input.checked = saved[key] !== false;
        document.querySelectorAll(`[data-column="${key}"]`).forEach(cell => { cell.hidden = !input.checked; });
    });
}

async function refreshAdminStore() {
    try {
        const [productResponse, orderResponse, categoryResponse] = await Promise.all([
            SportApi.getStaffProducts(), SportApi.getStaffOrders(), SportApi.getStaffCategories()
        ]);
        SportStore.saveProducts(productResponse.products || []);
        backendOrders = orderResponse.orders || [];
        const serverCategories = categoryResponse.categories || [];
        const serverNames = new Set(serverCategories.map(category => category.name.toLocaleLowerCase('vi')));
        const legacyCategories = SportStore.readCategories();
        for (const category of legacyCategories) {
            const name = String(category.name || '').trim();
            if (name.length < 2 || serverNames.has(name.toLocaleLowerCase('vi'))) continue;
            try {
                await SportApi.createStaffCategory({ name });
                serverNames.add(name.toLocaleLowerCase('vi'));
            } catch (error) {
                console.warn('Không thể chuyển danh mục cũ:', error.message);
            }
        }
        const latestCategories = await SportApi.getStaffCategories();
        SportStore.saveCategories(latestCategories.categories || serverCategories);
        renderAdminProducts();
        renderCategories();
    } catch (error) {
        console.warn('Không thể đồng bộ dữ liệu quản trị:', error.message);
    }
}

function renderAdminProducts() {
    const body = document.getElementById('adminProductRows');
    if (!body) return;
    const products = SportStore.readProducts();
    const orders = backendOrders;
    const filtered = productSearchResults();
    const pageSize = productPageSize();
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    currentProductPage = Math.min(currentProductPage, pageCount);
    const firstIndex = (currentProductPage - 1) * pageSize;
    const pageProducts = filtered.slice(firstIndex, firstIndex + pageSize);
    body.replaceChildren();
    pageProducts.forEach(product => {
        const row = document.createElement('tr');
        const sold = orders.reduce((total, order) => total + (String(order.id || '').startsWith('DEMO-REC-') ? 0 : order.items.reduce((subtotal, item) =>
            subtotal + (String(item.productId ?? item.id) === String(product.id) && !['Đã hủy'].includes(order.status) ? Number(item.quantity) : 0), 0)), 0);
        const selectCell = document.createElement('td');
        selectCell.className = 'select-column';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.dataset.productId = String(product.id);
        checkbox.checked = selectedProductIds.has(String(product.id));
        checkbox.setAttribute('aria-label', `Chọn ${product.name}`);
        checkbox.addEventListener('change', () => {
            if (checkbox.checked) selectedProductIds.add(String(product.id));
            else selectedProductIds.delete(String(product.id));
            updateProductSelectionUI(pageProducts.map(item => String(item.id)));
        });
        selectCell.append(checkbox);
        const name = document.createElement('td');
        name.className = 'product-name-cell';
        name.dataset.column = 'name';
        name.append(document.createTextNode(product.name));
        const code = document.createElement('span');
        code.className = 'table-subtext';
        code.textContent = `Mã SP: #SP-${String(product.id).padStart(3, '0')}`;
        name.append(code);
        const category = document.createElement('td');
        category.dataset.column = 'category';
        category.textContent = `${product.category} · ${product.brand}`;
        const price = document.createElement('td');
        price.dataset.column = 'price';
        price.textContent = SportStore.currency(SportStore.getDiscountedPrice(product));
        const soldCell = document.createElement('td');
        soldCell.dataset.column = 'sold';
        soldCell.textContent = String(sold);
        const stock = document.createElement('td');
        stock.dataset.column = 'stock';
        stock.textContent = `${product.stock} ${product.unit || 'Cái'}`;
        const statusCell = document.createElement('td');
        statusCell.dataset.column = 'status';
        const status = document.createElement('span');
        status.className = `badge ${product.active === false ? 'low-stock' : product.stock <= 5 ? 'low-stock' : 'in-stock'}`;
        status.textContent = product.active === false ? 'Ngừng kinh doanh' : product.stock <= 5 ? 'Sắp hết hàng' : 'Đang bán';
        statusCell.append(status);
        const createdAt = document.createElement('td');
        createdAt.dataset.column = 'createdAt';
        createdAt.textContent = formatProductDate(product.createdAt);
        const updatedAt = document.createElement('td');
        updatedAt.dataset.column = 'updatedAt';
        updatedAt.textContent = formatProductDate(product.updatedAt);
        const actionCell = document.createElement('td');
        const actions = document.createElement('div');
        actions.className = 'table-actions';
        addProductAction(actions, 'Chi tiết', 'secondary', () => openProductDetail(product));
        addProductAction(actions, 'Sửa', 'secondary', () => openProductDialog(product));
        addProductAction(actions, 'Sao chép', 'secondary', () => copyProducts([product.id]));
        addProductAction(actions, 'Nhập kho', 'secondary', () => receiveStock(product.id));
        addProductAction(actions, product.active === false ? 'Mở bán' : 'Ngừng bán', 'secondary', () => toggleProductActive(product.id));
        addProductAction(actions, 'Xóa', 'danger', () => deleteAdminProduct(product.id));
        actionCell.append(actions);
        row.append(selectCell, name, category, price, soldCell, stock, statusCell, createdAt, updatedAt, actionCell);
        body.append(row);
    });
    const noProducts = document.getElementById('noProducts');
    if (noProducts) noProducts.hidden = filtered.length > 0;
    const pageStatus = document.getElementById('productPageStatus');
    if (pageStatus) pageStatus.textContent = filtered.length ? `Trang ${currentProductPage} / ${pageCount} · ${filtered.length} sản phẩm` : 'Không có sản phẩm';
    const previous = document.getElementById('previousProductPage');
    const next = document.getElementById('nextProductPage');
    if (previous) previous.disabled = currentProductPage <= 1;
    if (next) next.disabled = currentProductPage >= pageCount;
    const selectVisible = document.getElementById('selectVisibleProducts');
    if (selectVisible) selectVisible.disabled = pageProducts.length === 0;
    const summary = document.getElementById('inventorySummary');
    if (summary) {
        const low = products.filter(product => product.stock <= 5 && product.active !== false).length;
        const quantity = products.reduce((sum, product) => sum + Number(product.stock), 0);
        summary.innerHTML = `<span><strong>${products.length}</strong> mặt hàng</span><span><strong>${quantity}</strong> sản phẩm trong kho</span><span class="${low ? 'inventory-warning' : ''}"><strong>${low}</strong> mặt hàng sắp hết</span>`;
    }
    applyProductColumnSettings();
    updateProductSelectionUI(pageProducts.map(product => String(product.id)));
}

function openProductDetail(product) {
    productDetailSelection = product;
    const dialog = document.getElementById('productDetailDialog');
    const content = document.getElementById('productDetailContent');
    const title = document.getElementById('productDetailTitle');
    if (!dialog || !content) return;
    title.textContent = product.name;
    content.replaceChildren();
    if (product.image) {
        const image = document.createElement('img');
        image.className = 'product-detail-image';
        image.src = product.image;
        image.alt = product.name;
        image.loading = 'lazy';
        content.append(image);
    }
    const fields = [
        ['Mã sản phẩm', `SP-${String(product.id).padStart(3, '0')}`], ['Danh mục', product.category],
        ['Thương hiệu', product.brand], ['Môn thể thao', product.sport], ['Giá bán', SportStore.currency(product.price)],
        ['Giá khuyến mãi', Number(product.salePrice) > 0 ? SportStore.currency(product.salePrice) : 'Không áp dụng'],
        ['Tồn kho', `${product.stock} ${product.unit || 'Cái'}`], ['Kích cỡ', (product.sizes || []).join(', ') || '—'],
        ['Trạng thái', product.active === false ? 'Ngừng bán' : 'Đang bán'], ['Ngày tạo', formatProductDate(product.createdAt)],
        ['Ngày cập nhật', formatProductDate(product.updatedAt)], ['Đường dẫn ảnh', product.image || '—'],
        ['Mô tả', product.description || '—'], ['Thông số kỹ thuật', product.specs || '—']
    ];
    fields.forEach(([label, value]) => {
        const item = document.createElement('div');
        item.className = 'product-detail-item';
        const heading = document.createElement('span');
        heading.textContent = label;
        const text = document.createElement('p');
        text.textContent = String(value);
        item.append(heading, text);
        content.append(item);
    });
    dialog.showModal();
}

async function copyProducts(ids) {
    if (!ids.length) return;
    try {
        const result = await SportApi.copyStaffProducts(ids);
        selectedProductIds.clear();
        currentProductPage = 1;
        await refreshAdminStore();
        alert(`Đã sao chép ${result.copied} sản phẩm thành bản nháp. Tồn kho bản sao được đặt về 0.`);
    } catch (error) { alert(error.message || 'Không thể sao chép sản phẩm.'); }
}

async function archiveSelectedProducts(ids = [...selectedProductIds]) {
    if (!ids.length || !confirm(`Ngừng bán ${ids.length} sản phẩm đã chọn? Dữ liệu và đơn hàng cũ vẫn được giữ.`)) return;
    try {
        const result = await SportApi.archiveStaffProducts(ids);
        selectedProductIds.clear();
        await refreshAdminStore();
        alert(`Đã ngừng bán ${result.archived} sản phẩm.`);
    } catch (error) { alert(error.message || 'Không thể ngừng bán sản phẩm.'); }
}

function openProductDialog(product) {
    const dialog = document.getElementById('productDialog');
    const form = document.getElementById('productForm');
    const categories = SportStore.readCategories().filter(category => category.active);
    const categorySelect = form.elements.category;
    categorySelect.replaceChildren();
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.name;
        option.textContent = category.name;
        categorySelect.append(option);
    });
    document.getElementById('productDialogTitle').textContent = product ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm';
    form.reset();
    form.elements.id.value = product?.id || '';
    if (product) {
        ['name', 'category', 'brand', 'sport', 'price', 'salePrice', 'stock', 'unit', 'image', 'description', 'specs'].forEach(name => {
            form.elements[name].value = product[name] ?? '';
        });
        form.elements.sizes.value = (product.sizes || []).join(', ');
        form.elements.colors.value = (product.colors || []).join(', ');
    }
    dialog.showModal();
}

async function toggleProductActive(id) {
    const product = SportStore.getProduct(id);
    if (!product) return;
    try {
        await SportApi.updateStaffProduct(id, { active: product.active === false });
        await refreshAdminStore();
    } catch (error) { alert(error.message || 'Không cập nhật được sản phẩm.'); }
}

function receiveStock(id) {
    const product = SportStore.getProduct(id);
    if (!product) return;
    const dialog = document.getElementById('stockDialog');
    const form = document.getElementById('stockForm');
    if (!dialog || !form) return;
    form.elements.productId.value = String(product.id);
    form.elements.amount.value = '1';
    document.getElementById('stockProductName').textContent = product.name;
    document.getElementById('stockCurrentQuantity').textContent = `Tồn hiện tại: ${product.stock} ${product.unit || 'Cái'}`;
    document.getElementById('stockFormMessage').textContent = 'Số lượng nhập sẽ được cộng vào tồn kho hiện tại.';
    dialog.showModal();
    form.elements.amount.focus();
    form.elements.amount.select();
}

async function deleteAdminProduct(id) {
    const product = SportStore.getProduct(id);
    if (!product || !confirm(`Ngừng kinh doanh "${product.name}"?`)) return;
    try {
        await SportApi.deleteStaffProduct(id);
        await refreshAdminStore();
    } catch (error) { alert(error.message || 'Không cập nhật được sản phẩm.'); }
}

function productExportRows() {
    return SportStore.readProducts().map(product => ({
        ProductID: product.id,
        ProductName: product.name,
        PathImage: product.image || '',
        ProductType: product.category,
        Quantity: Number(product.stock),
        Unit: product.unit || 'Cái',
        Price: Number(product.price),
        Description: product.description || '',
        CreateDate: product.createdAt || '',
        UpdateDate: product.updatedAt || '',
        Brand: product.brand || '',
        Sport: product.sport || '',
        SalePrice: Number(product.salePrice || 0),
        Sizes: (product.sizes || []).join(', '),
        Colors: (product.colors || []).join(', '),
        Specs: product.specs || '',
        Active: product.active !== false
    }));
}

function downloadProductFile(name, content, mimeType) {
    const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = name;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportProducts(format) {
    const rows = productExportRows();
    const stamp = new Date().toISOString().slice(0, 10);
    if (format === 'json') {
        downloadProductFile(`san-pham-${stamp}.json`, JSON.stringify(rows, null, 2), 'application/json');
        return;
    }
    if (format === 'xml') {
        const escapeXml = value => String(value ?? '').replace(/[<>&"']/g, character => ({
            '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;'
        })[character]);
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<Products>${rows.map(row =>
            `<Product>${Object.entries(row).map(([key, value]) => `<${key}>${escapeXml(value)}</${key}>`).join('')}</Product>`
        ).join('')}</Products>`;
        downloadProductFile(`san-pham-${stamp}.xml`, xml, 'application/xml');
        return;
    }
    const headers = Object.keys(rows[0] || {
        ProductID: '', ProductName: '', PathImage: '', ProductType: '', Quantity: '', Unit: '',
        Price: '', Description: '', CreateDate: '', UpdateDate: '', Brand: '', Sport: '', SalePrice: '', Sizes: '', Specs: '', Active: ''
    });
    const escapeCsv = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const csv = `\uFEFF${headers.map(escapeCsv).join(',')}\r\n${rows.map(row => headers.map(key => escapeCsv(row[key])).join(',')).join('\r\n')}`;
    downloadProductFile(`san-pham-${stamp}.csv`, csv, 'text/csv');
}

function parseCsv(text) {
    const records = [];
    let row = [];
    let value = '';
    let quoted = false;
    for (let index = 0; index < text.length; index += 1) {
        const character = text[index];
        if (quoted && character === '"' && text[index + 1] === '"') { value += '"'; index += 1; }
        else if (character === '"') quoted = !quoted;
        else if (!quoted && character === ',') { row.push(value); value = ''; }
        else if (!quoted && (character === '\n' || character === '\r')) {
            if (character === '\r' && text[index + 1] === '\n') index += 1;
            row.push(value);
            if (row.some(cell => cell.trim())) records.push(row);
            row = [];
            value = '';
        } else value += character;
    }
    row.push(value);
    if (row.some(cell => cell.trim())) records.push(row);
    if (quoted) throw new Error('Tệp CSV có dấu ngoặc kép chưa được đóng.');
    if (records.length < 2) throw new Error('Tệp CSV cần có dòng tiêu đề và ít nhất một sản phẩm.');
    const headers = records[0].map(header => header.replace(/^\uFEFF/, '').trim());
    return records.slice(1).map(record => Object.fromEntries(headers.map((header, index) => [header, record[index] ?? ''])));
}

function normalizeImportRow(row) {
    const lookup = new Map(Object.entries(row || {}).map(([key, value]) => [key.trim().toLocaleLowerCase('vi'), value]));
    const get = (...keys) => {
        for (const key of keys) {
            const value = lookup.get(key.toLocaleLowerCase('vi'));
            if (value !== undefined) return value;
        }
        return undefined;
    };
    const sizesValue = get('Sizes', 'sizes');
    const colorsValue = get('Colors', 'colors', 'Color', 'color');
    return {
        ProductID: get('ProductID', 'id'), ProductName: get('ProductName', 'name'),
        PathImage: get('PathImage', 'image'), ProductType: get('ProductType', 'category'),
        Quantity: Number(get('Quantity', 'stock')), Unit: get('Unit', 'unit') || 'Cái',
        Price: Number(get('Price', 'price')), Description: get('Description', 'description') || '',
        CreateDate: get('CreateDate', 'createdAt') || '', UpdateDate: get('UpdateDate', 'updatedAt') || '',
        Brand: get('Brand', 'brand') || 'SportStore', Sport: get('Sport', 'sport') || 'Đa môn',
        SalePrice: Number(get('SalePrice', 'salePrice') || 0),
        Sizes: Array.isArray(sizesValue) ? sizesValue : String(sizesValue || '').split(',').map(value => value.trim()).filter(Boolean),
        Colors: Array.isArray(colorsValue) ? colorsValue : String(colorsValue || '').split(',').map(value => value.trim()).filter(Boolean),
        Specs: get('Specs', 'specs') || '', Active: get('Active', 'active') ?? true
    };
}

function parseProductXml(text) {
    const xml = new DOMParser().parseFromString(text, 'application/xml');
    if (xml.querySelector('parsererror')) throw new Error('Tệp XML không đúng định dạng.');
    const nodes = [...xml.getElementsByTagName('*')].filter(node => node.localName.toLowerCase() === 'product');
    if (!nodes.length) throw new Error('Tệp XML không có thẻ Product nào.');
    return nodes.map(node => {
        const values = {};
        [...node.children].forEach(child => { values[child.localName] = child.textContent; });
        return normalizeImportRow(values);
    });
}

async function importProductFile(file) {
    const status = document.getElementById('productImportStatus');
    if (!file) return;
    try {
        const raw = (await file.text()).replace(/^\uFEFF/, '');
        const extension = file.name.split('.').pop().toLocaleLowerCase('en');
        let rows;
        if (extension === 'json' || raw.trimStart().startsWith('[') || raw.trimStart().startsWith('{')) {
            const json = JSON.parse(raw);
            const sourceRows = Array.isArray(json) ? json : json.products;
            if (!Array.isArray(sourceRows)) throw new Error('JSON cần chứa một mảng sản phẩm hoặc thuộc tính products.');
            rows = sourceRows.map(normalizeImportRow);
        } else if (extension === 'xml') rows = parseProductXml(raw);
        else if (extension === 'csv' || extension === 'txt') rows = parseCsv(raw).map(normalizeImportRow);
        else throw new Error('Hỗ trợ nhập CSV tương thích Excel, JSON hoặc XML. Hãy lưu bảng tính thành CSV UTF-8 trước khi nhập.');
        if (!rows.length || rows.length > 500) throw new Error('Tệp cần có từ 1 đến 500 sản phẩm.');
        const result = await SportApi.importStaffProducts(rows);
        if (status) status.textContent = `Đã nhập ${result.imported} sản phẩm. Mã sản phẩm được hệ thống tạo mới.`;
        currentProductPage = 1;
        await refreshAdminStore();
    } catch (error) {
        if (status) status.textContent = `Không thể nhập: ${error.message || 'Tệp không hợp lệ.'}`;
    }
}

function renderCategories() {
    const body = document.getElementById('categoryRows');
    if (!body) return;
    const categories = SportStore.readCategories();
    const products = SportStore.readProducts();
    body.replaceChildren();
    categories.forEach(category => {
        const row = document.createElement('tr');
        const name = document.createElement('td');
        name.textContent = category.name;
        const code = document.createElement('td');
        code.textContent = `CAT-${String(category.id).padStart(3, '0')}`;
        const productCount = document.createElement('td');
        productCount.textContent = String(products.filter(product => product.category === category.name).length);
        const state = document.createElement('td');
        const badge = document.createElement('span');
        badge.className = `badge ${category.active ? 'in-stock' : 'low-stock'}`;
        badge.textContent = category.active ? 'Đang hoạt động' : 'Đã ẩn';
        state.append(badge);
        const actions = document.createElement('td');
        const rename = document.createElement('button');
        rename.className = 'secondary';
        rename.textContent = 'Đổi tên';
        rename.addEventListener('click', async () => {
            const nextName = prompt('Tên danh mục:', category.name)?.trim();
            if (!nextName || categories.some(item => item.id !== category.id && item.name.toLocaleLowerCase('vi') === nextName.toLocaleLowerCase('vi'))) return;
            try {
                await SportApi.updateStaffCategory(category.id, { name: nextName });
                await refreshAdminStore();
            } catch (error) { alert(error.message || 'Không thể đổi tên danh mục.'); }
        });
        const toggle = document.createElement('button');
        toggle.className = 'secondary';
        toggle.textContent = category.active ? 'Ẩn' : 'Kích hoạt';
        toggle.addEventListener('click', async () => {
            try {
                await SportApi.updateStaffCategory(category.id, { active: !category.active });
                await refreshAdminStore();
            } catch (error) { alert(error.message || 'Không thể cập nhật danh mục.'); }
        });
        const remove = document.createElement('button');
        remove.className = 'danger';
        remove.textContent = 'Xóa';
        remove.disabled = Number(productCount.textContent) > 0;
        remove.title = remove.disabled ? 'Chuyển sản phẩm sang danh mục khác trước khi xóa.' : '';
        remove.addEventListener('click', async () => {
            if (remove.disabled || !confirm(`Xóa danh mục "${category.name}"?`)) return;
            try {
                await SportApi.deleteStaffCategory(category.id);
                await refreshAdminStore();
            } catch (error) { alert(error.message || 'Không thể xóa danh mục.'); }
        });
        actions.append(rename, toggle, remove);
        row.append(name, code, productCount, state, actions);
        body.append(row);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const pageSizeInput = document.getElementById('productsPerPage');
    const savedPageSize = Number(localStorage.getItem(PRODUCT_PAGE_SIZE_KEY));
    if (pageSizeInput && [10, 12, 15].includes(savedPageSize)) pageSizeInput.value = String(savedPageSize);
    try {
        const savedColumns = JSON.parse(localStorage.getItem(PRODUCT_COLUMN_KEY) || '{}');
        document.querySelectorAll('[data-column-toggle]').forEach(input => {
            if (Object.hasOwn(savedColumns, input.dataset.columnToggle)) input.checked = savedColumns[input.dataset.columnToggle] !== false;
        });
    } catch { localStorage.removeItem(PRODUCT_COLUMN_KEY); }
    refreshAdminStore();
    document.getElementById('productSearch')?.addEventListener('input', () => { currentProductPage = 1; renderAdminProducts(); });
    document.getElementById('lowStockOnly')?.addEventListener('change', () => { currentProductPage = 1; renderAdminProducts(); });
    pageSizeInput?.addEventListener('change', () => {
        localStorage.setItem(PRODUCT_PAGE_SIZE_KEY, String(productPageSize()));
        currentProductPage = 1;
        renderAdminProducts();
    });
    document.getElementById('previousProductPage')?.addEventListener('click', () => { currentProductPage -= 1; renderAdminProducts(); });
    document.getElementById('nextProductPage')?.addEventListener('click', () => { currentProductPage += 1; renderAdminProducts(); });
    document.getElementById('selectVisibleProducts')?.addEventListener('change', event => {
        const visibleIds = [...document.querySelectorAll('#adminProductRows tr input[type="checkbox"]')]
            .map(input => input.dataset.productId).filter(Boolean);
        visibleIds.forEach(id => event.currentTarget.checked ? selectedProductIds.add(id) : selectedProductIds.delete(id));
        renderAdminProducts();
    });
    document.getElementById('copySelectedProducts')?.addEventListener('click', () => copyProducts([...selectedProductIds]));
    document.getElementById('archiveSelectedProducts')?.addEventListener('click', () => archiveSelectedProducts());
    document.querySelectorAll('[data-column-toggle]').forEach(input => input.addEventListener('change', () => {
        const columns = {};
        document.querySelectorAll('[data-column-toggle]').forEach(toggle => { columns[toggle.dataset.columnToggle] = toggle.checked; });
        localStorage.setItem(PRODUCT_COLUMN_KEY, JSON.stringify(columns));
        applyProductColumnSettings();
    }));
    document.getElementById('exportCsv')?.addEventListener('click', () => exportProducts('csv'));
    document.getElementById('exportJson')?.addEventListener('click', () => exportProducts('json'));
    document.getElementById('exportXml')?.addEventListener('click', () => exportProducts('xml'));
    document.getElementById('importProducts')?.addEventListener('click', () => document.getElementById('productImportFile')?.click());
    document.getElementById('productImportFile')?.addEventListener('change', async event => {
        await importProductFile(event.currentTarget.files?.[0]);
        event.currentTarget.value = '';
    });
    const detailDialog = document.getElementById('productDetailDialog');
    document.getElementById('closeProductDetail')?.addEventListener('click', () => detailDialog.close());
    document.getElementById('closeProductDetailFooter')?.addEventListener('click', () => detailDialog.close());
    document.getElementById('editProductFromDetail')?.addEventListener('click', () => {
        if (!productDetailSelection) return;
        detailDialog.close();
        openProductDialog(productDetailSelection);
    });
    const stockDialog = document.getElementById('stockDialog');
    document.getElementById('closeStockDialog')?.addEventListener('click', () => stockDialog.close());
    document.getElementById('cancelStockDialog')?.addEventListener('click', () => stockDialog.close());
    document.getElementById('stockForm')?.addEventListener('submit', async event => {
        event.preventDefault();
        const form = event.currentTarget;
        const product = SportStore.getProduct(form.elements.productId.value);
        const amount = Number(form.elements.amount.value);
        const message = document.getElementById('stockFormMessage');
        const submit = document.getElementById('confirmStockReceipt');
        if (!product) { message.textContent = 'Không tìm thấy sản phẩm. Hãy tải lại trang rồi thử lại.'; return; }
        if (!Number.isSafeInteger(amount) || amount <= 0 || !Number.isSafeInteger(Number(product.stock) + amount)) {
            message.textContent = 'Nhập số nguyên dương hợp lệ, trong giới hạn tồn kho.';
            form.elements.amount.focus();
            return;
        }
        submit.disabled = true;
        message.textContent = 'Đang cập nhật tồn kho…';
        try {
            await SportApi.updateStaffProduct(product.id, { stock: Number(product.stock) + amount });
            stockDialog.close();
            await refreshAdminStore();
        } catch (error) {
            message.textContent = error.message || 'Không cập nhật được tồn kho. Vui lòng thử lại.';
        } finally {
            submit.disabled = false;
        }
    });
    document.addEventListener('keydown', event => {
        if (!event.altKey || event.ctrlKey || event.metaKey) return;
        const key = event.key.toLocaleLowerCase('en');
        if (key === 'n') { event.preventDefault(); openProductDialog(); }
        else if (key === 's') { event.preventDefault(); document.getElementById('productSearch')?.focus(); }
        else if (key === 'e') {
            const selected = [...selectedProductIds];
            if (selected.length === 1) { event.preventDefault(); openProductDialog(SportStore.getProduct(selected[0])); }
        } else if (key === 'c') { event.preventDefault(); copyProducts([...selectedProductIds]); }
        else if (key === 'delete' && selectedProductIds.size) { event.preventDefault(); archiveSelectedProducts(); }
    });
    document.getElementById('addProduct')?.addEventListener('click', () => openProductDialog());
    document.getElementById('closeProductDialog')?.addEventListener('click', () => document.getElementById('productDialog').close());
    document.getElementById('cancelProduct')?.addEventListener('click', () => document.getElementById('productDialog').close());
    document.getElementById('productForm')?.addEventListener('submit', async event => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const products = SportStore.readProducts();
        const id = data.get('id');
        const existing = products.find(product => String(product.id) === String(id));
        const price = Number(data.get('price'));
        const salePrice = Number(data.get('salePrice') || 0);
        const stock = Number(data.get('stock'));
        if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(salePrice) || salePrice < 0 || salePrice >= price || !Number.isInteger(stock) || stock < 0) {
            alert('Kiểm tra lại giá bán, giá khuyến mãi và số lượng tồn kho.');
            return;
        }
        const image = String(data.get('image')).trim();
        if (image && !image.startsWith('/images/') && !/^https:\/\/[\w.-]+(?:\/|$)/i.test(image)) {
            alert('Ảnh cần dùng đường dẫn /images/ hoặc URL HTTPS hợp lệ.');
            return;
        }
        const product = {
            ...(existing || { id: Date.now(), active: true }),
            name: String(data.get('name')).trim(),
            category: String(data.get('category')),
            brand: String(data.get('brand')).trim(),
            sport: String(data.get('sport')).trim(),
            price, salePrice, stock,
            unit: String(data.get('unit') || 'Cái').trim(),
            sizes: String(data.get('sizes')).split(',').map(value => value.trim()).filter(Boolean),
            colors: String(data.get('colors')).split(',').map(value => value.trim()).filter(Boolean),
            image: image || existing?.image || '',
            description: String(data.get('description')).trim(),
            specs: String(data.get('specs')).trim()
        };
        try {
            if (existing) await SportApi.updateStaffProduct(existing.id, product);
            else await SportApi.createStaffProduct(product);
            document.getElementById('productDialog').close();
            await refreshAdminStore();
        } catch (error) {
            alert(error.message || 'Không thể lưu sản phẩm.');
        }
    });
    document.getElementById('categoryForm')?.addEventListener('submit', async event => {
        event.preventDefault();
        const field = document.getElementById('categoryName');
        const name = field.value.trim();
        try {
            await SportApi.createStaffCategory({ name });
            field.value = '';
            await refreshAdminStore();
        } catch (error) { alert(error.message || 'Không thể thêm danh mục.'); }
    });
    window.addEventListener('sportstore:data-change', renderAdminProducts);
});

