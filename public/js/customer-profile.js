document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('profileForm');
    const message = document.getElementById('profileMessage');
    const field = id => document.getElementById(id);
    let account = SportApi.getSession();

    function storeSession(user) {
        account = { ...account, ...user };
        const storage = localStorage.getItem('sportstoreSession') ? localStorage : sessionStorage;
        storage.setItem('sportstoreSession', JSON.stringify(account));
    }

    async function loadProfile() {
        if (account?.role !== 'customer') {
            message.textContent = 'Đăng nhập bằng tài khoản khách hàng để cập nhật hồ sơ.';
            return;
        }
        try {
            const response = await SportApi.getMyProfile();
            storeSession(response.user);
            field('profileName').value = account.name || '';
            field('profileEmail').value = account.email || '';
            field('profilePhone').value = account.phone || '';
            const addressResponse = await SportApi.getMyAddresses();
            const addresses = addressResponse.addresses || [];
            const primary = addresses.find(address => address.isDefault) || addresses[0];
            field('profileAddress').value = primary?.address || '';
        } catch (error) {
            message.textContent = error.message || 'Không tải được hồ sơ từ máy chủ.';
        }
    }

    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (account?.role !== 'customer') return;
        const name = field('profileName').value.trim();
        const phone = field('profilePhone').value.trim();
        const address = field('profileAddress').value.trim();
        if (name.length < 2 || !/^[+()\d .-]{8,20}$/.test(phone)) {
            message.textContent = 'Vui lòng kiểm tra họ tên và số điện thoại.';
            return;
        }

        const submit = form.querySelector('[type="submit"]');
        submit.disabled = true;
        try {
            const response = await SportApi.updateMyProfile({ name, phone });
            storeSession(response.user);
            if (address.length >= 5) {
                const saved = await SportApi.getMyAddresses();
                const addresses = saved.addresses || [];
                const primary = addresses.find(item => item.isDefault) || addresses[0];
                const addressPayload = { name, phone, address, isDefault: true };
                if (primary) await SportApi.updateMyAddress(primary.id, addressPayload);
                else await SportApi.createMyAddress(addressPayload);
            }
            message.textContent = 'Thông tin cá nhân đã được lưu vào tài khoản.';
        } catch (error) {
            message.textContent = error.message || 'Không thể lưu thông tin lên máy chủ.';
        } finally {
            submit.disabled = false;
        }
    });

    document.getElementById('logoutButton').addEventListener('click', () => {
        fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin', keepalive: true }).catch(() => {});
        sessionStorage.removeItem('sportstoreSession');
        sessionStorage.removeItem('sportstoreAccessToken');
        localStorage.removeItem('sportstoreSession');
        localStorage.removeItem('sportstoreAccessToken');
        sessionStorage.removeItem('sportstoreSupportTicketId');
        location.assign('/login');
    });

    loadProfile();
});
