const accountRoles = { customer: 'Khách hàng', staff: 'Nhân viên', admin: 'Quản lý' };
let managedUsers = [];
let selectedUserRole = 'customer';

async function loadManagedUsers() {
    try {
        const response = await SportApi.getStaffUsers();
        managedUsers = response.users || [];
        renderManagedUsers();
    } catch (error) {
        const empty = document.getElementById('usersEmpty');
        if (empty) {
            empty.hidden = false;
            empty.textContent = error.message || 'Không tải được danh sách tài khoản.';
        }
    }
}

function makeActionButton(label, className, handler) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = label;
    button.addEventListener('click', handler);
    return button;
}

function renderManagedUsers() {
    const body = document.getElementById('userRows');
    if (!body) return;
    const query = (document.getElementById('userSearch')?.value || '').trim().toLocaleLowerCase('vi');
    const users = managedUsers.filter(user => user.role === selectedUserRole
        && `${user.name} ${user.email} ${user.phone || ''}`.toLocaleLowerCase('vi').includes(query));
    body.replaceChildren();
    users.forEach(user => {
        const isDemoCustomer = String(user.id || '').startsWith('DEMO-REC-');
        const row = document.createElement('tr');
        const name = document.createElement('td');
        name.textContent = user.name;
        const contact = document.createElement('td');
        contact.textContent = `${user.email} · ${user.phone || 'Chưa có SĐT'}`;
        const roleCell = document.createElement('td');
        const role = document.createElement('select');
        role.setAttribute('aria-label', `Nhóm quyền của ${user.email}`);
        Object.entries(accountRoles).forEach(([value, label]) => {
            const option = document.createElement('option');
            option.value = value;
            option.textContent = label;
            option.selected = user.role === value;
            role.append(option);
        });
        role.disabled = isDemoCustomer;
        role.addEventListener('change', async () => {
            try {
                await SportApi.updateStaffUser(user.id, { role: role.value });
                await loadManagedUsers();
            } catch (error) {
                window.alert(error.message || 'Không thể cập nhật quyền tài khoản.');
                role.value = user.role;
            }
        });
        roleCell.append(role);
        const stateCell = document.createElement('td');
        const state = document.createElement('span');
        state.className = `badge ${user.active === false ? 'low-stock' : 'in-stock'}`;
        state.textContent = isDemoCustomer ? 'Khách ảo · không đăng nhập' : user.active === false ? 'Đã khóa' : 'Đang hoạt động';
        stateCell.append(state);
        const actionCell = document.createElement('td');
        const actions = document.createElement('div');
        actions.className = 'table-actions';
        if (isDemoCustomer) {
            actionCell.textContent = 'Dữ liệu mô phỏng cho gợi ý sản phẩm';
            row.append(name, contact, roleCell, stateCell, actionCell);
            body.append(row);
            return;
        }
        actions.append(makeActionButton('Sửa', 'secondary', async () => {
            const nameValue = window.prompt('Họ tên:', user.name);
            if (nameValue === null) return;
            const phoneValue = window.prompt('Số điện thoại:', user.phone || '');
            if (phoneValue === null) return;
            try {
                await SportApi.updateStaffUser(user.id, { name: nameValue.trim(), phone: phoneValue.trim() });
                await loadManagedUsers();
            } catch (error) { window.alert(error.message || 'Không thể lưu tài khoản.'); }
        }));
        actions.append(makeActionButton(user.active === false ? 'Mở khóa' : 'Khóa', 'secondary', async () => {
            try {
                await SportApi.updateStaffUser(user.id, { active: user.active === false });
                await loadManagedUsers();
            } catch (error) { window.alert(error.message || 'Không thể cập nhật trạng thái tài khoản.'); }
        }));
        actions.append(makeActionButton('Xóa', 'danger', async () => {
            if (!window.confirm(`Xóa tài khoản ${user.email}? Tài khoản sẽ bị vô hiệu hóa.`)) return;
            try {
                await SportApi.deleteStaffUser(user.id);
                await loadManagedUsers();
            } catch (error) { window.alert(error.message || 'Không thể xóa tài khoản.'); }
        }));
        actionCell.append(actions);
        row.append(name, contact, roleCell, stateCell, actionCell);
        body.append(row);
    });
    const empty = document.getElementById('usersEmpty');
    if (empty) empty.hidden = users.length > 0;
    const count = document.getElementById('userGroupCount');
    if (count) count.textContent = `${users.length} tài khoản`;
}

document.addEventListener('DOMContentLoaded', () => {
    loadManagedUsers();
    document.getElementById('userSearch')?.addEventListener('input', renderManagedUsers);
    document.querySelectorAll('[data-role-filter]').forEach(button => button.addEventListener('click', () => {
        selectedUserRole = button.dataset.roleFilter;
        document.querySelectorAll('[data-role-filter]').forEach(tab => tab.classList.toggle('active', tab === button));
        renderManagedUsers();
    }));
    document.getElementById('addStaff')?.addEventListener('click', () => {
        document.getElementById('staffFormPanel').hidden = !document.getElementById('staffFormPanel').hidden;
    });
    document.getElementById('staffForm')?.addEventListener('submit', async event => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const user = {
            name: String(data.get('name')).trim(),
            email: String(data.get('email')).trim().toLowerCase(),
            phone: String(data.get('phone')).trim(),
            role: String(data.get('role')),
            password: String(data.get('password'))
        };
        const message = document.getElementById('userFormMessage');
        try {
            await SportApi.createStaffUser(user);
            form.reset();
            document.getElementById('staffFormPanel').hidden = true;
            message.textContent = 'Đã tạo tài khoản.';
            await loadManagedUsers();
        } catch (error) {
            message.textContent = error.message || 'Không thể tạo tài khoản.';
        }
    });
});
