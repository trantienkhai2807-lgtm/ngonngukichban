const roleDestinations = {
    customer: '/',
    staff: '/staff/orders',
    admin: '/admin/reports'
};

function showAuthMessage(element, message, isSuccess) {
    element.textContent = message;
    element.classList.toggle('is-success', isSuccess);
}

async function saveServerSession(result, remember = false) {
    const user = result.user;
    const storage = remember ? localStorage : sessionStorage;
    const otherStorage = remember ? sessionStorage : localStorage;
    storage.setItem('sportstoreSession', JSON.stringify(user));
    storage.removeItem('sportstoreAccessToken');
    otherStorage.removeItem('sportstoreAccessToken');
    otherStorage.removeItem('sportstoreSession');
    sessionStorage.removeItem('sportstoreSupportTicketId');
    sessionStorage.removeItem('sportstoreSupportToken');
    if (user.role === 'customer') {
        let guestCart = [];
        try { guestCart = JSON.parse(localStorage.getItem('cart') || '[]'); } catch { guestCart = []; }
        try {
            const response = await SportApi.mergeMyCart(Array.isArray(guestCart) ? guestCart.map(item => ({ productId: item.productId ?? item.id, quantity: item.quantity, size: item.size || '', color: item.color || '' })) : []);
            localStorage.setItem(`sportstoreCart:${user.id}`, JSON.stringify(response.items || []));
            localStorage.removeItem(`sportstoreCartPending:${user.id}`);
            localStorage.removeItem('cart');
        } catch (error) {
            if (Array.isArray(guestCart) && guestCart.length) localStorage.setItem(`sportstoreCart:${user.id}`, JSON.stringify(guestCart));
        }
    }
    window.location.assign(roleDestinations[user.role] || '/products');
}

const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async event => {
        event.preventDefault();
        const message = document.getElementById('registerMessage');
        const payload = {
            name: document.getElementById('registerName').value.trim(),
            email: document.getElementById('registerEmail').value.trim().toLowerCase(),
            phone: document.getElementById('registerPhone').value.trim(),
            password: document.getElementById('registerPassword').value
        };
        if (payload.password !== document.getElementById('confirmPassword').value) {
            showAuthMessage(message, 'Mật khẩu xác nhận chưa trùng khớp.', false);
            return;
        }
        try {
            const result = await SportApi.request('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
            if (result.verificationRequired) {
                registerForm.reset();
                showAuthMessage(message, result.emailSent
                    ? 'Tài khoản đã được tạo. Hãy mở email để xác minh trước khi đăng nhập.'
                    : 'Tài khoản đã được tạo nhưng email chưa gửi được. Hãy thử gửi lại liên kết xác minh.', true);
                return;
            }
            showAuthMessage(message, 'Tạo tài khoản thành công. Đang đăng nhập...', true);
            await saveServerSession(result);
        } catch (error) {
            showAuthMessage(message, error.message || 'Không thể tạo tài khoản.', false);
        }
    });
}

const passwordResetRequestForm = document.getElementById('passwordResetRequestForm');
if (passwordResetRequestForm) {
    passwordResetRequestForm.addEventListener('submit', async event => {
        event.preventDefault();
        const message = document.getElementById('passwordResetRequestMessage');
        const email = document.getElementById('recoveryEmail').value.trim().toLowerCase();
        try {
            const result = await SportApi.request('/auth/password/forgot', { method: 'POST', body: JSON.stringify({ email }) });
            showAuthMessage(message, result.message, true);
        } catch (error) {
            showAuthMessage(message, error.message || 'Không thể gửi hướng dẫn lúc này.', false);
        }
    });
}

const resendVerificationForm = document.getElementById('resendVerificationForm');
if (resendVerificationForm) {
    resendVerificationForm.addEventListener('submit', async event => {
        event.preventDefault();
        const message = document.getElementById('resendVerificationMessage');
        const email = document.getElementById('verificationEmail').value.trim().toLowerCase();
        try {
            const result = await SportApi.request('/auth/email/resend', { method: 'POST', body: JSON.stringify({ email }) });
            showAuthMessage(message, result.message, true);
        } catch (error) {
            showAuthMessage(message, error.message || 'Không thể gửi liên kết lúc này.', false);
        }
    });
}

const verifyEmailButton = document.getElementById('verifyEmailButton');
if (verifyEmailButton) {
    verifyEmailButton.addEventListener('click', async () => {
        const message = document.getElementById('verifyEmailMessage');
        const token = new URLSearchParams(window.location.search).get('token') || '';
        verifyEmailButton.disabled = true;
        try {
            await SportApi.request('/auth/email/verify', { method: 'POST', body: JSON.stringify({ token }) });
            showAuthMessage(message, 'Email đã được xác minh. Bạn có thể đăng nhập.', true);
        } catch (error) {
            showAuthMessage(message, error.message || 'Liên kết đã hết hạn hoặc không hợp lệ.', false);
            verifyEmailButton.disabled = false;
        }
    });
}

const passwordResetForm = document.getElementById('passwordResetForm');
if (passwordResetForm) {
    passwordResetForm.addEventListener('submit', async event => {
        event.preventDefault();
        const message = document.getElementById('passwordResetMessage');
        const password = document.getElementById('newPassword').value;
        if (password !== document.getElementById('confirmNewPassword').value) {
            showAuthMessage(message, 'Mật khẩu xác nhận chưa trùng khớp.', false);
            return;
        }
        try {
            await SportApi.request('/auth/password/reset', {
                method: 'POST',
                body: JSON.stringify({ token: new URLSearchParams(window.location.search).get('token') || '', password })
            });
            passwordResetForm.reset();
            showAuthMessage(message, 'Đã đổi mật khẩu. Các phiên cũ đã được đăng xuất, hãy đăng nhập lại.', true);
        } catch (error) {
            showAuthMessage(message, error.message || 'Liên kết đặt lại đã hết hạn hoặc không hợp lệ.', false);
        }
    });
}

const loginForm = document.getElementById('loginForm');
if (loginForm) {
    const emailInput = document.getElementById('loginEmail');
    const rememberInput = document.getElementById('rememberLogin');
    const mfaField = document.getElementById('loginMfaField');
    const mfaCodeInput = document.getElementById('loginMfaCode');
    let mfaChallenge = false;
    const rememberedEmail = localStorage.getItem('sportstoreRememberedEmail') || '';
    if (rememberedEmail) {
        emailInput.value = rememberedEmail;
        rememberInput.checked = true;
    }
    loginForm.addEventListener('submit', async event => {
        event.preventDefault();
        const message = document.getElementById('loginMessage');
        const payload = {
            email: emailInput.value.trim().toLowerCase(),
            password: document.getElementById('loginPassword').value,
            rememberMe: rememberInput.checked
        };
        if (mfaChallenge) {
            const enteredCode = mfaCodeInput.value.trim();
            if (/^\d{6}$/.test(enteredCode)) payload.totpCode = enteredCode;
            else payload.recoveryCode = enteredCode;
        }
        try {
            const result = await SportApi.request('/auth/login', { method: 'POST', body: JSON.stringify(payload) });
            if (result.mfaRequired) {
                mfaChallenge = true;
                mfaField.hidden = false;
                showAuthMessage(message, 'Nhập mã từ ứng dụng xác thực hoặc dùng một mã khôi phục.', false);
                mfaCodeInput.focus();
                return;
            }
            if (rememberInput.checked) localStorage.setItem('sportstoreRememberedEmail', payload.email);
            else localStorage.removeItem('sportstoreRememberedEmail');
            await saveServerSession(result, rememberInput.checked);
        } catch (error) {
            showAuthMessage(message, error.message || 'Không thể đăng nhập.', false);
        }
    });
}
