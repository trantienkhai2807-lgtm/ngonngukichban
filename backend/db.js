const mysql = require('mysql2/promise');

let pool;

function requiredEnvironment(name) {
    const value = process.env[name];
    if (!value) throw new Error(`Thiếu cấu hình MySQL ${name}. Hãy thiết lập trong file .env.`);
    return value;
}

function getPool() {
    if (pool) return pool;
    const port = Number(process.env.DB_PORT || 3306);
    const connectionLimit = Number(process.env.DB_CONNECTION_LIMIT || 10);
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('DB_PORT không hợp lệ.');
    if (!Number.isInteger(connectionLimit) || connectionLimit < 1 || connectionLimit > 100) throw new Error('DB_CONNECTION_LIMIT phải từ 1 đến 100.');

    pool = mysql.createPool({
        host: requiredEnvironment('DB_HOST'),
        port,
        user: requiredEnvironment('DB_USER'),
        password: process.env.DB_PASSWORD || '',
        database: requiredEnvironment('DB_NAME'),
        waitForConnections: true,
        connectionLimit,
        queueLimit: 0,
        charset: 'utf8mb4',
        timezone: 'Z',
        decimalNumbers: true,
        supportBigNumbers: true,
        bigNumberStrings: false
    });
    return pool;
}

async function query(sql, values = []) {
    return getPool().execute(sql, values);
}

async function transaction(work) {
    const connection = await getPool().getConnection();
    try {
        await connection.beginTransaction();
        const result = await work(connection);
        await connection.commit();
        return result;
    } catch (error) {
        try { await connection.rollback(); } catch (_) { /* retain the original database error */ }
        throw error;
    } finally {
        connection.release();
    }
}

async function checkConnection() {
    const [rows] = await query('SELECT 1 AS connected');
    return rows[0]?.connected === 1;
}

async function checkSchema() {
    await checkConnection();
    const required = ['001-initial-schema', '002-account-email-security', '003-admin-totp-mfa'];
    if (process.env.SEPAY_API_TOKEN?.trim()) required.push('004-vietqr-reconciliation');
    const [rows] = await query('SELECT version FROM schema_migrations');
    const applied = new Set(rows.map(row => row.version));
    if (!required.every(version => applied.has(version))) {
        const error = new Error('MySQL schema SportStore chưa được cập nhật. Hãy chạy npm run db:migrate.');
        error.code = 'DB_SCHEMA_MISSING';
        throw error;
    }
    return true;
}

async function closePool() {
    if (!pool) return;
    const activePool = pool;
    pool = undefined;
    await activePool.end();
}

module.exports = { getPool, query, transaction, checkConnection, checkSchema, closePool };
