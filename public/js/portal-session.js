document.addEventListener('DOMContentLoaded', () => {
    const logoutButton = document.getElementById('portalLogout');
    if (!logoutButton) return;
    logoutButton.addEventListener('click', () => {
        fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin', keepalive: true }).catch(() => {});
        [sessionStorage, localStorage].forEach(storage => {
            storage.removeItem('sportstoreAccessToken');
            storage.removeItem('sportstoreSession');
        });
        ['sportstoreStaffKey', 'sportstoreSupportTicketId', 'sportstoreSupportToken'].forEach(key => sessionStorage.removeItem(key));
        window.location.assign('/login');
    });
});
