const nodemailer = require('nodemailer');

let cachedTransport;
let cachedSignature = '';
const testOutbox = [];

function isTestTransport() {
    return process.env.NODE_ENV === 'test' && process.env.SPORTSTORE_TEST_EMAILS === '1';
}

function isConfigured() {
    if (isTestTransport()) return true;
    return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD && process.env.SMTP_FROM);
}

function getTransport() {
    if (!isConfigured()) {
        const error = new Error('SMTP chưa được cấu hình.');
        error.code = 'MAIL_NOT_CONFIGURED';
        throw error;
    }
    const signature = isTestTransport()
        ? 'test'
        : [process.env.SMTP_HOST, process.env.SMTP_PORT, process.env.SMTP_SECURE, process.env.SMTP_USER, process.env.SMTP_PASSWORD].join('\0');
    if (cachedTransport && signature === cachedSignature) return cachedTransport;

    if (isTestTransport()) {
        cachedTransport = nodemailer.createTransport({ jsonTransport: true });
    } else {
        const port = Number(process.env.SMTP_PORT || 587);
        if (!Number.isInteger(port) || port < 1 || port > 65535) {
            const error = new Error('SMTP_PORT không hợp lệ.');
            error.code = 'MAIL_CONFIG_INVALID';
            throw error;
        }
        const secure = process.env.SMTP_SECURE === 'true' || (process.env.SMTP_SECURE !== 'false' && port === 465);
        cachedTransport = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port,
            secure,
            requireTLS: !secure,
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
            connectionTimeout: 5000,
            greetingTimeout: 5000,
            socketTimeout: 10000,
            pool: true,
            maxConnections: 2,
            maxMessages: 100,
            tls: { rejectUnauthorized: true }
        });
    }
    cachedSignature = signature;
    return cachedTransport;
}

async function sendMail(message) {
    const from = process.env.SMTP_FROM || 'SportStore <no-reply@example.test>';
    const payload = { from, ...message };
    const result = await getTransport().sendMail(payload);
    if (isTestTransport()) testOutbox.push({ ...payload, serialized: String(result.message || '') });
    return result;
}

function getTestOutbox() {
    return testOutbox.slice();
}

function clearTestOutbox() {
    testOutbox.length = 0;
}

function resetTransport() {
    cachedTransport?.close?.();
    cachedTransport = undefined;
    cachedSignature = '';
}

module.exports = { isConfigured, sendMail, getTestOutbox, clearTestOutbox, resetTransport };
