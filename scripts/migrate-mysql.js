require('dotenv').config({ path: require('node:path').join(__dirname, '..', '.env') });

const fs = require('node:fs');
const path = require('node:path');
const { getPool } = require('../backend/db');

async function main() {
    const pool = getPool();

    try {
        const initialPath = path.join(__dirname, '..', 'migrations', '001-initial-schema.sql');
        const initialStatements = fs.readFileSync(initialPath, 'utf8').split(';').map(statement => statement.trim()).filter(Boolean);
        await pool.query(initialStatements[0]);

        const migrationFiles = ['001-initial-schema.sql', '002-account-email-security.sql', '003-admin-totp-mfa.sql', '004-vietqr-reconciliation.sql'];
        let applied = 0;
        for (const file of migrationFiles) {
            const version = file.replace(/\.sql$/i, '');
            const [existing] = await pool.execute('SELECT version FROM schema_migrations WHERE version = ?', [version]);
            if (existing.length) continue;
            const migrationPath = path.join(__dirname, '..', 'migrations', file);
            const statements = fs.readFileSync(migrationPath, 'utf8').split(';').map(statement => statement.trim()).filter(Boolean);
            if (version === '001-initial-schema') {
                for (const statement of statements.slice(1)) await pool.query(statement);
            } else if (version === '002-account-email-security') {
                const columnDefinitions = [
                    ['email_verified_at', 'DATETIME(3) NULL'],
                    ['email_verification_token_hash', 'CHAR(64) NULL'],
                    ['email_verification_expires_at', 'DATETIME(3) NULL'],
                    ['password_reset_token_hash', 'CHAR(64) NULL'],
                    ['password_reset_expires_at', 'DATETIME(3) NULL']
                ];
                const [columns] = await pool.query('SHOW COLUMNS FROM users');
                const existingColumns = new Set(columns.map(column => column.Field));
                for (const [name, definition] of columnDefinitions) {
                    if (!existingColumns.has(name)) await pool.query(`ALTER TABLE users ADD COLUMN ${name} ${definition}`);
                }
                const indexDefinitions = [
                    ['uq_users_email_verification_token', '(email_verification_token_hash)'],
                    ['uq_users_password_reset_token', '(password_reset_token_hash)']
                ];
                const [indexes] = await pool.query('SHOW INDEX FROM users');
                const existingIndexes = new Set(indexes.map(index => index.Key_name));
                for (const [name, definition] of indexDefinitions) {
                    if (!existingIndexes.has(name)) await pool.query(`ALTER TABLE users ADD UNIQUE KEY ${name} ${definition}`);
                }
                for (const statement of statements.slice(1)) await pool.query(statement);
            } else if (version === '003-admin-totp-mfa') {
                const columnDefinitions = [
                    ['mfa_enabled', 'TINYINT(1) NOT NULL DEFAULT 0'],
                    ['mfa_secret_encrypted', 'VARCHAR(512) NULL'],
                    ['mfa_pending_secret_encrypted', 'VARCHAR(512) NULL'],
                    ['mfa_recovery_code_hashes', 'JSON NULL'],
                    ['mfa_last_used_step', 'BIGINT NULL']
                ];
                const [columns] = await pool.query('SHOW COLUMNS FROM users');
                const existingColumns = new Set(columns.map(column => column.Field));
                for (const [name, definition] of columnDefinitions) {
                    if (!existingColumns.has(name)) await pool.query(`ALTER TABLE users ADD COLUMN ${name} ${definition}`);
                }
            } else if (version === '004-vietqr-reconciliation') {
                const [columns] = await pool.query('SHOW COLUMNS FROM payments');
                if (!columns.some(column => column.Field === 'sepay_transaction_id')) {
                    await pool.query(statements[0]);
                }
                const [fields] = await pool.query('SHOW COLUMNS FROM payments');
                const [indexes] = await pool.query('SHOW INDEX FROM payments');
                const transactionIndex = indexes.filter(index => index.Key_name === 'uq_payments_sepay_transaction');
                if (!fields.some(field => field.Field === 'sepay_paid_at') || transactionIndex.length !== 1
                    || transactionIndex[0].Column_name !== 'sepay_transaction_id' || Number(transactionIndex[0].Non_unique) !== 0) {
                    throw new Error('Cấu trúc đối soát VietQR chưa đầy đủ.');
                }
            }
            await pool.execute('INSERT INTO schema_migrations (version) VALUES (?)', [version]);
            applied += 1;
        }
        await pool.execute('INSERT IGNORE INTO store_write_lock (id) VALUES (1)');
        console.log(applied ? `Đã áp dụng ${applied} migration; không xóa bảng hiện có.` : 'Schema hiện hành đã được áp dụng trước đó.');
        const [tables] = await pool.query('SHOW TABLES');
        console.log(`Database đang có ${tables.length} bảng.`);
    } finally {
        await pool.end();
    }
}

main().catch(error => {
    console.error(`Không thể áp dụng schema MySQL (${error.code || 'ERROR'}). Hãy kiểm tra MySQL đang chạy, database đã được tạo và cấu hình .env.`);
    process.exitCode = 1;
});
