require('dotenv').config({ path: process.env.RESTORE_ENV_FILE || require('node:path').join(__dirname, '..', '.env') });

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { pipeline } = require('node:stream/promises');
const mysql = require('mysql2/promise');

const root = path.join(__dirname, '..');
const verifiableTables = new Set(['users', 'products', 'categories', 'orders', 'order_details', 'payments', 'sessions', 'carts', 'cart_items', 'return_requests', 'reviews']);

function myCnfValue(value) {
    return `"${String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r/g, '\\r').replace(/\n/g, '\\n')}"`;
}

async function fileSha256(filePath) {
    const hash = crypto.createHash('sha256');
    for await (const chunk of fs.createReadStream(filePath)) hash.update(chunk);
    return hash.digest('hex');
}

async function main() {
    const backupDirectory = path.resolve(root, 'backups');
    const backupPath = path.resolve(process.argv[2] || '');
    const safePrefix = `${backupDirectory}${path.sep}`;
    if (!process.argv[2] || !backupPath.startsWith(safePrefix) || !backupPath.endsWith('.sql') || !fs.existsSync(backupPath)) {
        throw new Error('Dùng file .sql nằm trong thư mục backups; ví dụ: npm run db:restore-test -- backups/sportstore-....sql');
    }

    const restoreName = process.env.DB_RESTORE_NAME || '';
    const productionName = process.env.DB_NAME || '';
    if (!/^sportstore_restore_[a-z0-9_]{1,48}$/.test(restoreName) || restoreName === productionName) {
        throw new Error('Đặt DB_RESTORE_NAME bắt đầu bằng sportstore_restore_ và khác DB_NAME.');
    }
    const manifestPath = `${backupPath}.manifest.json`;
    if (!fs.existsSync(manifestPath)) throw new Error('Thiếu manifest kiểm tra của bản sao lưu.');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const actualHash = await fileSha256(backupPath);
    if (actualHash !== manifest.sha256) throw new Error('SHA-256 không khớp; dừng khôi phục để tránh nhập file hỏng.');

    const host = process.env.DB_HOST || '127.0.0.1';
    const port = Number(process.env.DB_PORT || 3306);
    const user = process.env.DB_RESTORE_USER || process.env.DB_USER || '';
    const password = process.env.DB_RESTORE_PASSWORD ?? process.env.DB_PASSWORD ?? '';
    if (!user || !Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Cấu hình kết nối MySQL không hợp lệ.');

    const verifyConnection = await mysql.createConnection({ host, port, user, password, database: restoreName });
    try {
        const [existingTables] = await verifyConnection.query('SHOW TABLES');
        if (existingTables.length) throw new Error(`Database ${restoreName} đã có bảng. Chọn database thử nghiệm mới để không ghi đè dữ liệu.`);
    } finally {
        await verifyConnection.end();
    }

    const tempDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'sportstore-mysql-'));
    const defaultsPath = path.join(tempDirectory, 'client.cnf');
    const defaults = ['[client]', `host=${myCnfValue(host)}`, `port=${port}`, `user=${myCnfValue(user)}`, `password=${myCnfValue(password)}`, 'default-character-set=utf8mb4', ''].join('\n');
    let restoreProcess;
    let stderr = '';
    try {
        fs.writeFileSync(defaultsPath, defaults, { encoding: 'utf8', mode: 0o600, flag: 'wx' });
        restoreProcess = spawn(process.env.MYSQL_PATH || 'mysql', [`--defaults-extra-file=${defaultsPath}`, `--database=${restoreName}`], {
            stdio: ['pipe', 'ignore', 'pipe'], windowsHide: true
        });
        restoreProcess.stderr.on('data', chunk => { if (stderr.length < 8000) stderr += chunk.toString('utf8'); });
        const exitResult = new Promise((resolve, reject) => {
            restoreProcess.once('error', reject);
            restoreProcess.once('close', (code, signal) => resolve({ code, signal }));
        });
        const [{ code, signal }] = await Promise.all([
            exitResult,
            pipeline(fs.createReadStream(backupPath), restoreProcess.stdin)
        ]);
        if (code !== 0) throw new Error(`mysql nhập bản sao lưu thất bại (${signal || `exit ${code}`}). ${stderr.trim()}`);

        const restored = await mysql.createConnection({ host, port, user, password, database: restoreName });
        const counts = {};
        try {
            for (const table of Object.keys(manifest.recordCounts || {})) {
                if (!verifiableTables.has(table)) throw new Error('Manifest chứa tên bảng không được phép.');
                const [rows] = await restored.query(`SELECT COUNT(*) AS total FROM \`${table}\``);
                counts[table] = Number(rows[0]?.total || 0);
            }
        } finally {
            await restored.end();
        }
        const mismatches = Object.entries(manifest.recordCounts || {}).filter(([table, expected]) => counts[table] !== Number(expected));
        if (mismatches.length) throw new Error(`Khôi phục xong nhưng số bản ghi không khớp: ${mismatches.map(([table, expected]) => `${table} ${counts[table]}/${expected}`).join(', ')}`);
        console.log(`Khôi phục thử thành công vào ${restoreName}; không xóa database nào.`);
        console.log(`Đã đối chiếu ${Object.keys(counts).length} bảng: ${Object.entries(counts).map(([table, count]) => `${table}=${count}`).join(', ')}`);
    } catch (error) {
        if (restoreProcess && !restoreProcess.killed && restoreProcess.exitCode == null) restoreProcess.kill();
        console.error(`Không thể xác minh khôi phục: ${error.message}`);
        process.exitCode = 1;
    } finally {
        fs.rmSync(tempDirectory, { recursive: true, force: true });
    }
}

main().catch(error => {
    console.error(`Không thể xác minh khôi phục: ${error.message}`);
    process.exitCode = 1;
});
