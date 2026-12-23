function appendMessage(messages, text, role, products = []) {
    const message = document.createElement('div');
    message.className = `msg ${role}`;
    message.textContent = text;
    messages.append(message);
    if (role === 'ai' && Array.isArray(products) && products.length) {
        const list = document.createElement('div');
        list.className = 'chat-product-list';
        products.slice(0, 3).forEach(product => {
            const card = document.createElement('article');
            card.className = 'chat-product-card';
            const imageUrl = typeof product.image === 'string' ? product.image.trim() : '';
            if (imageUrl.startsWith('/images/') || imageUrl.startsWith('https://')) {
                const image = document.createElement('img');
                image.src = imageUrl;
                image.alt = '';
                image.loading = 'lazy';
                card.append(image);
            }
            const details = document.createElement('div');
            details.className = 'chat-product-details';
            const name = document.createElement('strong');
            name.textContent = product.name || 'Sản phẩm SportStore';
            const sport = document.createElement('span');
            sport.className = 'chat-product-sport';
            sport.textContent = [product.sport, product.category].filter(Boolean).join(' · ');
            const price = document.createElement('span');
            price.className = 'chat-product-price';
            const amount = Number(product.currentPrice ?? product.price);
            price.textContent = Number.isFinite(amount) ? `${amount.toLocaleString('vi-VN')}đ` : 'Liên hệ cửa hàng';
            const link = document.createElement('a');
            link.href = `/products/${encodeURIComponent(product.id)}`;
            link.textContent = 'Xem chi tiết';
            details.append(name, sport, price, link);
            card.append(details);
            list.append(card);
        });
        messages.append(list);
    }
    messages.scrollTop = messages.scrollHeight;
}

function appendQuickPrompts(messages, prompts) {
    if (!Array.isArray(prompts) || !prompts.length) return;
    const list = document.createElement('div');
    list.className = 'chat-quick-prompts';
    prompts.slice(0, 4).forEach(prompt => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = prompt;
        button.addEventListener('click', () => {
            const input = document.getElementById('userInput');
            if (!input || aiRequestInFlight) return;
            input.value = prompt;
            sendChatMessage();
        });
        list.append(button);
    });
    messages.append(list);
    messages.scrollTop = messages.scrollHeight;
}

let activeChatMode = 'ai';
let activeSupportTicket = null;
let supportPollTimer = null;
let aiConversation = [];
try {
    const savedConversation = JSON.parse(sessionStorage.getItem('sportstoreAiConversation') || '[]');
    if (Array.isArray(savedConversation)) aiConversation = savedConversation.filter(item => item && ['user', 'assistant'].includes(item.role)).slice(-10);
} catch (_) {
    aiConversation = [];
}
let aiRequestInFlight = false;

function supportCredentials() {
    return {
        id: sessionStorage.getItem('sportstoreSupportTicketId') || '',
        token: sessionStorage.getItem('sportstoreSupportToken') || ''
    };
}

function paintSupportTicket(ticket) {
    const messages = document.getElementById('chatMessages');
    if (!messages) return;
    messages.replaceChildren();
    ticket.messages.forEach(item => appendMessage(messages, item.text, item.role === 'customer' ? 'user' : 'ai'));
    document.getElementById('requestSupport').hidden = ticket.status !== 'Hoàn tất';
    if (ticket.status === 'Hoàn tất') {
        appendMessage(messages, 'Cuộc trò chuyện đã được nhân viên hoàn tất. Bạn có thể tạo yêu cầu mới nếu cần.', 'ai');
    }
}

async function refreshSupportTicket() {
    const credentials = supportCredentials();
    if (!credentials.id || !credentials.token || !window.SportApi) return null;
    try {
        const response = await SportApi.getSupportTicket(credentials.id, credentials.token);
        activeSupportTicket = response.ticket;
        if (activeChatMode === 'support') paintSupportTicket(activeSupportTicket);
        if (activeSupportTicket.status === 'Hoàn tất') {
            sessionStorage.removeItem('sportstoreSupportTicketId');
            sessionStorage.removeItem('sportstoreSupportToken');
            activeSupportTicket = null;
        }
        return response.ticket;
    } catch (_) {
        sessionStorage.removeItem('sportstoreSupportTicketId');
        sessionStorage.removeItem('sportstoreSupportToken');
        activeSupportTicket = null;
        return null;
    }
}

function renderChatMode(mode) {
    activeChatMode = mode;
    document.querySelectorAll('.chat-tab').forEach(tab => {
        const active = tab.dataset.chatMode === mode;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
    });
    const messages = document.getElementById('chatMessages');
    const header = document.getElementById('chatHeader');
    const input = document.getElementById('userInput');
    const requestButton = document.getElementById('requestSupport');
    if (!messages || !header || !input || !requestButton) return;
    messages.replaceChildren();
    if (mode === 'ai') {
        header.textContent = 'Chatbot tư vấn';
        input.placeholder = 'Hỏi chatbot về sản phẩm...';
        requestButton.hidden = true;
        appendMessage(messages, 'Xin chào! Bạn cần SportStore hỗ trợ điều gì?', 'ai');
        aiConversation.forEach(item => {
            appendMessage(messages, item.content, item.role === 'user' ? 'user' : 'ai', item.products || []);
            if (item.role === 'assistant') appendQuickPrompts(messages, item.quickReplies);
        });
        if (!aiConversation.length) appendQuickPrompts(messages, ['Tìm đồ tập gym', 'Giày chạy bộ', 'Vợt cầu lông', 'Dưới 1 triệu']);
        return;
    }
    header.textContent = 'Chat với nhân viên hỗ trợ';
    input.placeholder = 'Nhập nội dung cho nhân viên...';
    refreshSupportTicket().then(ticket => {
        if (activeChatMode !== 'support') return;
        if (ticket) paintSupportTicket(ticket);
        else {
            appendMessage(messages, 'Gửi tin nhắn hoặc bấm kết nối để tạo yêu cầu. Nhân viên sẽ trả lời tại đây.', 'ai');
            requestButton.hidden = false;
        }
    });
}

async function sendChatMessage() {
    if (activeChatMode === 'ai' && aiRequestInFlight) return;
    const input = document.getElementById('userInput');
    const message = input.value.trim();
    if (!message || !window.SportApi) return;
    input.value = '';
    const messages = document.getElementById('chatMessages');
    if (activeChatMode === 'support') {
        appendMessage(messages, message, 'user');
        const credentials = supportCredentials();
        try {
            if (credentials.id && credentials.token) {
                const response = await SportApi.sendSupportMessage(credentials.id, message, credentials.token);
                activeSupportTicket = response.ticket;
                paintSupportTicket(activeSupportTicket);
            } else {
                await createSupportTicket(message);
            }
        } catch (error) {
            appendMessage(messages, error.message || 'Không gửi được tin nhắn. Vui lòng thử lại.', 'ai');
        }
        return;
    }
    messages.querySelectorAll('.chat-quick-prompts').forEach(item => item.remove());
    appendMessage(messages, message, 'user');
    const waiting = document.createElement('div');
    waiting.className = 'msg ai';
    waiting.textContent = 'Đang hỏi chatbot AI…';
    messages.append(waiting);
    const sendButton = document.querySelector('.chat-input button');
    aiRequestInFlight = true;
    if (sendButton) sendButton.disabled = true;
    try {
        const response = await SportApi.askAssistant(message, aiConversation.slice(-10));
        waiting.remove();
        appendMessage(messages, response.reply, 'ai', response.recommendations || []);
        appendQuickPrompts(messages, response.quickReplies);
        aiConversation.push(
            { role: 'user', content: message },
            { role: 'assistant', content: response.reply, products: response.recommendations || [], quickReplies: response.quickReplies || [] }
        );
        aiConversation = aiConversation.slice(-10);
        sessionStorage.setItem('sportstoreAiConversation', JSON.stringify(aiConversation));
    } catch (error) {
        waiting.remove();
        appendMessage(messages, error.message || 'Chatbot đang bận. Vui lòng thử lại.', 'ai');
    } finally {
        aiRequestInFlight = false;
        if (sendButton) sendButton.disabled = false;
    }
}

async function createSupportTicket(message) {
    const account = JSON.parse(sessionStorage.getItem('sportstoreSession') || localStorage.getItem('sportstoreSession') || 'null');
    const response = await SportApi.createSupportTicket({
        name: account?.name || 'Khách vãng lai',
        email: account?.email || '',
        message: message || 'Tôi cần nhân viên hỗ trợ tiếp tục cuộc trò chuyện.'
    });
    sessionStorage.setItem('sportstoreSupportTicketId', response.ticket.id);
    sessionStorage.setItem('sportstoreSupportToken', response.customerToken);
    activeSupportTicket = response.ticket;
    paintSupportTicket(activeSupportTicket);
    appendMessage(document.getElementById('chatMessages'), 'Đã kết nối. Nhân viên có thể phản hồi trực tiếp trong cuộc trò chuyện này.', 'ai');
    document.getElementById('requestSupport').hidden = true;
}

function requestStaffSupport() {
    if (activeSupportTicket && activeSupportTicket.status !== 'Hoàn tất') return;
    createSupportTicket();
}

function startSupportPolling() {
    window.clearInterval(supportPollTimer);
    supportPollTimer = window.setInterval(() => {
        if (activeChatMode === 'support') refreshSupportTicket();
    }, 2500);
}

document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('userInput');
    input?.addEventListener('keydown', event => {
        if (event.key === 'Enter') sendChatMessage();
    });
    document.getElementById('sendChatMessage')?.addEventListener('click', sendChatMessage);
    document.getElementById('requestSupport')?.addEventListener('click', requestStaffSupport);
    document.querySelectorAll('.chat-tab').forEach(tab => tab.addEventListener('click', () => renderChatMode(tab.dataset.chatMode)));
    renderChatMode('ai');
    startSupportPolling();
});
