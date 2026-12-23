let selectedSupportId = '';
let supportTickets = [];
let supportPollTimer = null;

function setSupportError(message) {
    const status = document.getElementById('supportTicketStatus');
    if (status) status.textContent = message;
}

function renderSupportInbox() {
    const list = document.getElementById('supportTicketList');
    if (!list) return;
    list.replaceChildren();
    document.getElementById('supportTicketCount').textContent = `${supportTickets.filter(ticket => ticket.status !== 'Hoàn tất').length} yêu cầu đang mở`;
    supportTickets.slice().reverse().forEach(ticket => {
        const button = document.createElement('button');
        button.type = 'button';
        const statusClass = ticket.status === 'Hoàn tất' ? 'is-completed' : ticket.status === 'Đang hỗ trợ' ? 'is-supporting' : 'is-waiting';
        button.className = `support-ticket ${statusClass}${ticket.id === selectedSupportId ? ' is-selected' : ''}`;
        const name = document.createElement('strong');
        name.textContent = ticket.name;
        const lastMessage = document.createElement('span');
        lastMessage.textContent = ticket.messages.at(-1)?.text || 'Chưa có nội dung';
        const status = document.createElement('small');
        status.textContent = `${ticket.id} · ${ticket.status}`;
        button.append(name, lastMessage, status);
        button.addEventListener('click', () => {
            selectedSupportId = ticket.id;
            renderSupportInbox();
            renderSupportConversation();
        });
        list.append(button);
    });
    if (!supportTickets.length) {
        const empty = document.createElement('p');
        empty.className = 'empty-note';
        empty.textContent = 'Chưa có yêu cầu hỗ trợ. Tin nhắn khách gửi từ website sẽ xuất hiện tại đây.';
        list.append(empty);
    }
}

function renderSupportConversation() {
    const ticket = supportTickets.find(item => item.id === selectedSupportId);
    if (!ticket) return;
    document.getElementById('supportCustomer').textContent = ticket.name;
    document.getElementById('supportTicketStatus').textContent = `${ticket.id} · ${ticket.email || 'Khách vãng lai'} · ${ticket.status}`;
    const messages = document.getElementById('supportMessages');
    messages.replaceChildren();
    ticket.messages.forEach(item => {
        const message = document.createElement('p');
        message.className = `support-message ${item.role === 'staff' ? 'staff-message' : item.role === 'ai' ? 'ai-message' : 'customer-message'}`;
        message.textContent = item.text;
        messages.append(message);
    });
    messages.scrollTop = messages.scrollHeight;
    const resolved = ticket.status === 'Hoàn tất';
    document.getElementById('supportReply').disabled = resolved;
    document.querySelector('#supportForm button').disabled = resolved;
    document.getElementById('resolveSupport').disabled = resolved;
}

async function refreshSupportTickets() {
    try {
        const response = await SportApi.getStaffTickets();
        supportTickets = response.tickets || [];
        if (!supportTickets.some(ticket => ticket.id === selectedSupportId)) {
            selectedSupportId = supportTickets.find(ticket => ticket.status !== 'Hoàn tất')?.id || supportTickets[0]?.id || '';
        }
        renderSupportInbox();
        renderSupportConversation();
    } catch (error) {
        setSupportError(error.message || 'Không tải được yêu cầu hỗ trợ.');
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    await refreshSupportTickets();
    document.getElementById('supportForm').addEventListener('submit', async event => {
        event.preventDefault();
        const field = document.getElementById('supportReply');
        const message = field.value.trim();
        if (!message || !selectedSupportId) return;
        try {
            const response = await SportApi.sendSupportMessage(selectedSupportId, message, '', true);
            supportTickets = supportTickets.map(ticket => ticket.id === selectedSupportId ? response.ticket : ticket);
            field.value = '';
            renderSupportInbox();
            renderSupportConversation();
        } catch (error) {
            setSupportError(error.message || 'Không gửi được phản hồi.');
        }
    });
    document.getElementById('resolveSupport').addEventListener('click', async () => {
        if (!selectedSupportId) return;
        try {
            const response = await SportApi.setSupportStatus(selectedSupportId, 'Hoàn tất');
            supportTickets = supportTickets.map(ticket => ticket.id === selectedSupportId ? response.ticket : ticket);
            renderSupportInbox();
            renderSupportConversation();
        } catch (error) {
            setSupportError(error.message || 'Không thể hoàn tất cuộc trò chuyện.');
        }
    });
    supportPollTimer = window.setInterval(refreshSupportTickets, 3000);
});
