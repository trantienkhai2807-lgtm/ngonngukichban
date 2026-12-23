(function () {
    const list = document.getElementById('savedAddressList');
    const form = document.getElementById('savedAddressForm');
    if (!list || !form) return;

    const field = id => document.getElementById(id);
    const message = text => { field('savedAddressMessage').textContent = text; };
    const resetForm = () => {
        form.reset();
        field('savedAddressId').value = '';
        field('savedAddressSubmit').textContent = 'Thêm địa chỉ';
        field('savedAddressCancel').hidden = true;
    };

    function render(addresses) {
        list.replaceChildren();
        if (!addresses.length) {
            const empty = document.createElement('p');
            empty.className = 'saved-address-empty';
            empty.textContent = 'Bạn chưa lưu địa chỉ giao hàng nào.';
            list.append(empty);
            return;
        }
        addresses.forEach(address => {
            const card = document.createElement('article');
            card.className = 'saved-address-card';
            const title = document.createElement('strong');
            title.textContent = `${address.name}${address.isDefault ? ' · Mặc định' : ''}`;
            const phone = document.createElement('p');
            phone.textContent = address.phone;
            const detail = document.createElement('p');
            detail.textContent = address.address;
            const actions = document.createElement('div');
            actions.className = 'saved-address-actions';
            const button = (label, action, secondary = false) => {
                const element = document.createElement('button');
                element.type = 'button';
                element.className = secondary ? 'button button-outline' : 'button';
                element.textContent = label;
                element.addEventListener('click', () => handleAction(action, address));
                actions.append(element);
            };
            button('Sửa', 'edit', true);
            if (!address.isDefault) button('Đặt mặc định', 'default', true);
            button('Xóa', 'delete', true);
            card.append(title, phone, detail, actions);
            list.append(card);
        });
    }

    async function load() {
        if (getCurrentAccount()?.role !== 'customer') {
            message('Đăng nhập bằng tài khoản khách hàng để quản lý địa chỉ.');
            return;
        }
        try {
            const response = await SportApi.getMyAddresses();
            render(response.addresses || []);
        } catch (error) {
            message(error.message || 'Không tải được sổ địa chỉ.');
        }
    }

    async function handleAction(action, address) {
        if (action === 'edit') {
            field('savedAddressId').value = address.id;
            field('savedAddressName').value = address.name;
            field('savedAddressPhone').value = address.phone;
            field('savedAddressText').value = address.address;
            field('savedAddressDefault').checked = Boolean(address.isDefault);
            field('savedAddressSubmit').textContent = 'Lưu thay đổi';
            field('savedAddressCancel').hidden = false;
            field('savedAddressName').focus();
            return;
        }
        try {
            if (action === 'default') await SportApi.updateMyAddress(address.id, { isDefault: true });
            if (action === 'delete') await SportApi.deleteMyAddress(address.id);
            await load();
            message(action === 'delete' ? 'Đã xóa địa chỉ.' : 'Đã cập nhật địa chỉ mặc định.');
        } catch (error) {
            message(error.message || 'Không thể cập nhật địa chỉ.');
        }
    }

    form.addEventListener('submit', async event => {
        event.preventDefault();
        const data = new FormData(form);
        const address = {
            name: String(data.get('name') || '').trim(),
            phone: String(data.get('phone') || '').trim(),
            address: String(data.get('address') || '').trim(),
            isDefault: data.get('isDefault') === 'on'
        };
        try {
            const id = String(data.get('addressId') || '');
            if (id) await SportApi.updateMyAddress(id, address);
            else await SportApi.createMyAddress(address);
            resetForm();
            await load();
            message(id ? 'Đã lưu thay đổi địa chỉ.' : 'Đã thêm địa chỉ vào tài khoản.');
        } catch (error) {
            message(error.message || 'Không thể lưu địa chỉ.');
        }
    });
    field('savedAddressCancel').addEventListener('click', resetForm);
    load();
})();
