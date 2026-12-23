const mfaStatus = document.getElementById('mfaStatus');
const mfaMessage = document.getElementById('mfaMessage');
const mfaSetupArea = document.getElementById('mfaSetupArea');
const mfaSetupDetails = document.getElementById('mfaSetupDetails');
const mfaRecoveryArea = document.getElementById('mfaRecoveryArea');
const mfaDisableArea = document.getElementById('mfaDisableArea');

function showMfaMessage(message, success = false) {
    mfaMessage.textContent = message;
    mfaMessage.classList.toggle('is-success', success);
}

async function refreshMfaStatus() {
    try {
        const status = await SportApi.request('/auth/mfa/status');
        if (status.enabled) {
            mfaStatus.textContent = `MFA đang bật · còn ${status.recoveryCodesRemaining} mã khôi phục`;
            document.getElementById('beginMfaSetup').hidden = true;
            mfaDisableArea.hidden = false;
            mfaSetupDetails.hidden = true;
        } else {
            mfaStatus.textContent = status.setupPending ? 'Có bước thiết lập đang chờ xác nhận.' : 'MFA chưa được bật.';
            document.getElementById('beginMfaSetup').hidden = false;
            mfaDisableArea.hidden = true;
        }
    } catch (error) {
        mfaStatus.textContent = error.message || 'Không thể tải trạng thái bảo mật.';
    }
}

document.getElementById('beginMfaSetup').addEventListener('click', async () => {
    try {
        const result = await SportApi.request('/auth/mfa/setup', { method: 'POST', body: JSON.stringify({}) });
        document.getElementById('mfaSetupSecret').textContent = result.secret;
        document.getElementById('mfaSetupUri').value = result.uri;
        mfaSetupDetails.hidden = false;
        showMfaMessage('Nhập khóa hoặc URI vào ứng dụng xác thực, sau đó nhập mã 6 chữ số để xác nhận.', true);
    } catch (error) {
        showMfaMessage(error.message || 'Không thể bắt đầu thiết lập MFA.');
    }
});

document.getElementById('mfaEnableForm').addEventListener('submit', async event => {
    event.preventDefault();
    const code = new FormData(event.currentTarget).get('code');
    try {
        const result = await SportApi.request('/auth/mfa/enable', { method: 'POST', body: JSON.stringify({ code }) });
        document.getElementById('mfaRecoveryCodes').textContent = result.recoveryCodes.join('\n');
        mfaRecoveryArea.hidden = false;
        mfaSetupDetails.hidden = true;
        document.getElementById('beginMfaSetup').hidden = true;
        showMfaMessage('MFA đã bật. Lưu mã khôi phục; đăng nhập kế tiếp sẽ yêu cầu mã xác thực.', true);
        await refreshMfaStatus();
    } catch (error) {
        showMfaMessage(error.message || 'Không thể bật MFA.');
    }
});

document.getElementById('hideRecoveryCodes').addEventListener('click', () => {
    mfaRecoveryArea.hidden = true;
    document.getElementById('mfaRecoveryCodes').textContent = '';
});

document.getElementById('mfaDisableForm').addEventListener('submit', async event => {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get('code') || '').trim();
    const payload = /^\d{6}$/.test(value) ? { code: value } : { recoveryCode: value };
    try {
        await SportApi.request('/auth/mfa/disable', { method: 'POST', body: JSON.stringify(payload) });
        event.currentTarget.reset();
        showMfaMessage('MFA đã được tắt. Hãy bật lại sau khi thiết bị xác thực đã sẵn sàng.', true);
        await refreshMfaStatus();
    } catch (error) {
        showMfaMessage(error.message || 'Không thể tắt MFA.');
    }
});

document.getElementById('mfaRecoveryCodes').textContent = '';
refreshMfaStatus();
