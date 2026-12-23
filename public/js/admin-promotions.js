let promotionProducts = [];
let promotionCategories = [];
let promotionChoicesReady = Promise.resolve();

function getPromotionState(promotion) {
    const now = Date.now();
    if (promotion.active === false) return 'Đã ngừng';
    if (promotion.startAt && new Date(promotion.startAt).getTime() > now) return 'Sắp bắt đầu';
    if (promotion.endAt && new Date(promotion.endAt).getTime() < now) return 'Đã kết thúc';
    if (Number(promotion.limit) && Number(promotion.used || 0) >= Number(promotion.limit)) return 'Hết lượt';
    return 'Đang hoạt động';
}

function setPromotionMessage(message, kind = 'info') {
    const element = document.getElementById('promotionFormMessage');
    if (!element) return;
    element.textContent = message;
    element.dataset.kind = kind;
}

function fillPromotionCategories(selected = '') {
    const select = document.getElementById('promotionCategory');
    if (!select) return;
    const current = select.value;
    select.replaceChildren(new Option('Toàn bộ cửa hàng', ''));
    const names = new Set([
        ...promotionCategories.filter(category => category.active !== false).map(category => category.name),
        ...promotionProducts.map(product => product.category)
    ].map(name => String(name || '').trim()).filter(Boolean));
    if (selected && !names.has(selected)) names.add(selected);
    [...names].sort((a, b) => a.localeCompare(b, 'vi')).forEach(name => select.add(new Option(name, name)));
    select.value = selected || current || '';
}

function fillPromotionProducts(category = '', selectedId = '') {
    const select = document.getElementById('promotionProduct');
    if (!select) return;
    select.replaceChildren(new Option(category ? 'Tất cả sản phẩm trong nhóm' : 'Tất cả sản phẩm', ''));
    const matches = promotionProducts.filter(product => !category || product.category === category);
    matches.forEach(product => {
        const code = `SP-${String(product.id).padStart(3, '0')}`;
        const status = product.active === false ? ' · Ngừng bán' : '';
        select.add(new Option(`${product.name} · ${code}${status}`, String(product.id)));
    });
    if (selectedId && !matches.some(product => String(product.id) === String(selectedId))) {
        select.add(new Option(`Sản phẩm #${selectedId} (không còn trong danh mục)`, String(selectedId)));
    }
    select.value = selectedId || '';
}

function formatPromotionDate(value) {
    if (!value) return '';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleString('vi-VN');
}

function promotionScopeLabel(promotion) {
    const product = promotionProducts.find(item => String(item.id) === String(promotion.productId));
    if (product) return `${promotion.category || product.category} · ${product.name}`;
    if (promotion.productId) return `${promotion.category || 'Sản phẩm'} · #${promotion.productId}`;
    return promotion.category || 'Toàn bộ cửa hàng';
}

function appendPromotionAction(container, label, className, handler) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = label;
    button.addEventListener('click', handler);
    container.append(button);
}

function renderPromotions() {
    const body = document.getElementById('promotionRows');
    if (!body) return;
    body.replaceChildren();
    const promotions = SportStore.readPromotions();
    const listStatus = document.getElementById('promotionListStatus');
    if (listStatus) listStatus.textContent = `${promotions.length} chương trình · dữ liệu đồng bộ từ máy chủ`;
    if (!promotions.length) {
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = 9;
        cell.className = 'empty-note';
        cell.textContent = 'Chưa có chương trình khuyến mại. Hãy tạo chương trình ở biểu mẫu phía trên.';
        row.append(cell);
        body.append(row);
        return;
    }
    promotions.forEach(promotion => {
        const row = document.createElement('tr');
        const values = [
            promotion.name, promotion.type === 'Flash Sale' ? 'Không cần mã' : promotion.code, `${promotion.discount}%`, promotion.type || 'Voucher',
            promotionScopeLabel(promotion),
            [formatPromotionDate(promotion.startAt), formatPromotionDate(promotion.endAt)].filter(Boolean).join(' → ') || 'Không giới hạn',
            `${Number(promotion.used || 0)} / ${Number(promotion.limit || 0) || '∞'}`, getPromotionState(promotion)
        ];
        values.forEach((value, index) => {
            const cell = document.createElement('td');
            if (index === 7) {
                const badge = document.createElement('span');
                badge.className = `badge ${value === 'Đang hoạt động' ? 'in-stock' : 'low-stock'}`;
                badge.textContent = value;
                cell.append(badge);
            } else cell.textContent = String(value);
            row.append(cell);
        });
        const actions = document.createElement('td');
        actions.className = 'promotion-row-actions';
        appendPromotionAction(actions, 'Sửa', 'secondary', () => editPromotion(promotion.id));
        appendPromotionAction(actions, promotion.active === false ? 'Kích hoạt' : 'Ngừng', promotion.active === false ? 'secondary' : 'danger', async () => {
            const nextActive = promotion.active === false;
            try {
                await SportApi.updateStaffPromotion(promotion.id, { active: nextActive });
                await loadAdminPromotions();
            } catch (error) { setPromotionMessage(error.message || 'Không cập nhật được trạng thái chương trình.', 'error'); }
        });
        row.append(actions);
        body.append(row);
    });
}

async function loadAdminPromotions() {
    const status = document.getElementById('promotionListStatus');
    if (status) status.textContent = 'Đang tải chương trình…';
    try {
        const response = await SportApi.getStaffPromotions();
        SportStore.savePromotions(response.promotions || []);
        renderPromotions();
    } catch (error) {
        if (status) status.textContent = `Không tải được khuyến mại: ${error.message || 'Hãy thử tải lại trang.'}`;
        const body = document.getElementById('promotionRows');
        if (body) body.replaceChildren();
    }
}

async function loadPromotionChoices() {
    const status = document.getElementById('promotionListStatus');
    try {
        const [productResponse, categoryResponse] = await Promise.all([
            SportApi.getStaffProducts(), SportApi.getStaffCategories()
        ]);
        promotionProducts = productResponse.products || [];
        promotionCategories = categoryResponse.categories || [];
        fillPromotionCategories();
        fillPromotionProducts();
        renderPromotions();
    } catch (error) {
        if (status) status.textContent = `Không tải được danh sách nhóm hàng: ${error.message || 'Hãy thử tải lại trang.'}`;
    }
}

function localDateTimeValue(value) {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function resetPromotionForm(message = '') {
    const form = document.getElementById('promotionForm');
    form.reset();
    form.elements.id.value = '';
    fillPromotionCategories();
    fillPromotionProducts('');
    document.getElementById('promotionFormTitle').textContent = 'Tạo chương trình ưu đãi';
    document.getElementById('promotionFormDescription').textContent = 'Chọn toàn bộ cửa hàng, một nhóm hàng hoặc một sản phẩm cụ thể.';
    document.getElementById('savePromotion').textContent = 'Tạo chương trình';
    document.getElementById('cancelPromotionEdit').hidden = true;
    syncPromotionCodeField();
    setPromotionMessage(message || 'Flash Sale cần chọn ít nhất một nhóm hàng hoặc sản phẩm.', message ? 'success' : 'info');
}

async function editPromotion(id) {
    await promotionChoicesReady;
    const promotion = SportStore.readPromotions().find(item => String(item.id) === String(id));
    if (!promotion) return;
    const form = document.getElementById('promotionForm');
    form.elements.id.value = promotion.id;
    form.elements.name.value = promotion.name || '';
    form.elements.code.value = promotion.code || '';
    form.elements.discount.value = String(promotion.discount || '');
    form.elements.type.value = promotion.type || 'Voucher';
    syncPromotionCodeField();
    fillPromotionCategories(promotion.category || '');
    fillPromotionProducts(promotion.category || '', promotion.productId || '');
    form.elements.limit.value = String(Number(promotion.limit || 0));
    form.elements.startAt.value = localDateTimeValue(promotion.startAt);
    form.elements.endAt.value = localDateTimeValue(promotion.endAt);
    document.getElementById('promotionFormTitle').textContent = 'Cập nhật chương trình';
    document.getElementById('promotionFormDescription').textContent = `Đang sửa ${promotion.name}. Số lượt đã sử dụng được bảo toàn.`;
    document.getElementById('savePromotion').textContent = 'Lưu thay đổi';
    document.getElementById('cancelPromotionEdit').hidden = false;
    setPromotionMessage('Cập nhật thông tin rồi nhấn “Lưu thay đổi”.', 'info');
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    form.elements.name.focus({ preventScroll: true });
}

function validatePromotionForm(values, existingPromotion) {
    if (values.name.length < 2) return 'Tên chương trình cần có ít nhất 2 ký tự.';
    if (values.type === 'Voucher' && !/^[A-Z0-9][A-Z0-9_-]{1,39}$/.test(values.code)) return 'Mã voucher cần dài 2–40 ký tự, chỉ gồm chữ, số, dấu gạch ngang hoặc gạch dưới.';
    if (!Number.isInteger(values.discount) || values.discount < 1 || values.discount > 90) return 'Mức giảm phải là số nguyên từ 1% đến 90%.';
    if (!Number.isSafeInteger(values.limit) || values.limit < 0) return 'Số lượt tối đa phải là số nguyên không âm.';
    if (!['Voucher', 'Flash Sale'].includes(values.type)) return 'Loại chương trình không hợp lệ.';
    if (values.startAt && Number.isNaN(new Date(values.startAt).getTime())) return 'Thời gian bắt đầu không hợp lệ.';
    if (values.endAt && Number.isNaN(new Date(values.endAt).getTime())) return 'Thời gian kết thúc không hợp lệ.';
    if (values.startAt && values.endAt && new Date(values.startAt) >= new Date(values.endAt)) return 'Thời gian bắt đầu phải trước thời gian kết thúc.';
    if (values.type === 'Flash Sale' && !values.category && !values.productId) return 'Flash Sale cần chọn một nhóm hàng hoặc sản phẩm cụ thể.';
    const duplicate = values.code && SportStore.readPromotions().some(item =>
        String(item.id) !== String(existingPromotion?.id || '') && String(item.code || '').toUpperCase() === values.code
    );
    if (duplicate) return 'Mã này đã được dùng cho một chương trình khác.';
    return '';
}

function syncPromotionCodeField() {
    const type = document.querySelector('#promotionForm [name="type"]')?.value;
    const code = document.querySelector('#promotionForm [name="code"]');
    const label = document.getElementById('promotionCodeLabel');
    const hint = document.getElementById('promotionCodeHint');
    const isVoucher = type !== 'Flash Sale';
    if (code) {
        code.required = isVoucher;
        code.placeholder = isVoucher ? 'SPORT10' : 'Không cần nhập với Flash Sale';
        if (!isVoucher) code.value = '';
    }
    if (label) label.textContent = isVoucher ? 'Mã voucher' : 'Mã voucher (không bắt buộc)';
    if (hint) hint.textContent = isVoucher
        ? 'Khách nhập mã này tại giỏ hàng để nhận ưu đãi.'
        : 'Flash Sale tự áp dụng theo nhóm/sản phẩm và thời gian đã chọn.';
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('promotionForm');
    const categorySelect = document.getElementById('promotionCategory');
    const productSelect = document.getElementById('promotionProduct');
    promotionChoicesReady = loadPromotionChoices();
    loadAdminPromotions();
    document.querySelector('#promotionForm [name="type"]')?.addEventListener('change', syncPromotionCodeField);
    syncPromotionCodeField();

    categorySelect?.addEventListener('change', () => fillPromotionProducts(categorySelect.value));
    productSelect?.addEventListener('change', () => {
        const product = promotionProducts.find(item => String(item.id) === productSelect.value);
        if (!product) return;
        categorySelect.value = product.category || '';
        fillPromotionProducts(categorySelect.value, product.id);
    });
    document.getElementById('cancelPromotionEdit')?.addEventListener('click', () => resetPromotionForm());

    form?.addEventListener('submit', async event => {
        event.preventDefault();
        const id = String(form.elements.id.value || '');
        const existingPromotion = id ? SportStore.readPromotions().find(item => String(item.id) === id) : null;
        const startValue = String(form.elements.startAt.value || '');
        const endValue = String(form.elements.endAt.value || '');
        const values = {
            name: String(form.elements.name.value || '').trim(),
            code: String(form.elements.code.value || '').trim().toUpperCase(),
            discount: Number(form.elements.discount.value),
            type: String(form.elements.type.value || 'Voucher'),
            category: String(form.elements.category.value || ''),
            productId: String(form.elements.productId.value || ''),
            limit: Number(form.elements.limit.value || 0),
            startAt: startValue,
            endAt: endValue
        };
        const validationMessage = validatePromotionForm(values, existingPromotion);
        if (validationMessage) { setPromotionMessage(validationMessage, 'error'); return; }
        if (values.type === 'Flash Sale') values.code = '';
        values.startAt = values.startAt ? new Date(values.startAt).toISOString() : '';
        values.endAt = values.endAt ? new Date(values.endAt).toISOString() : '';
        const selectedProduct = promotionProducts.find(product => String(product.id) === values.productId);
        if (values.productId && !selectedProduct) { setPromotionMessage('Sản phẩm đã chọn không còn tồn tại.', 'error'); return; }
        if (selectedProduct && !values.category) values.category = selectedProduct.category || '';

        const submit = document.getElementById('savePromotion');
        submit.disabled = true;
        setPromotionMessage(id ? 'Đang lưu thay đổi…' : 'Đang tạo chương trình…', 'info');
        try {
            if (id) await SportApi.updateStaffPromotion(id, values);
            else await SportApi.createStaffPromotion(values);
            resetPromotionForm(id ? 'Đã cập nhật chương trình.' : 'Đã tạo chương trình.');
            await loadAdminPromotions();
        } catch (error) {
            setPromotionMessage(error.message || 'Không thể lưu chương trình. Hãy kiểm tra thông tin và thử lại.', 'error');
        } finally {
            submit.disabled = false;
        }
    });
});
