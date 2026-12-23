require('dotenv').config({ path: require('node:path').join(__dirname, '..', '.env') });

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { Transform } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const mysql = require('mysql2/promise');

const root = path.join(__dirname, '..');

function required(name) {
    const value = process.env[name];
    if (value == null || value === '') throw new Error(`Thiếu cấu hình ${name} trong .env.`);
    return value;
}

function myCnfValue(value) {
    return `"${String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r/g, '\\r').replace(/\n/g, '\\n')}"`;
}

async function main() {
    const dbName = required('DB_NAME');
    const host = process.env.DB_HOST || '127.0.0.1';
    const port = Number(process.env.DB_PORT || 3306);
    const user = required('DB_USER');
    const password = process.env.DB_PASSWORD || '';
    if (!/^[a-zA-Z0-9_$-]{1,64}$/.test(dbName)) throw new Error('DB_NAME chỉ được gồm chữ, số, gạch dưới và gạch ngang.');
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('DB_PORT không hợp lệ.');

    const backupDirectory = path.join(root, 'backups');
    fs.mkdirSync(backupDirectory, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const finalPath = path.join(backupDirectory, `sportstore-${stamp}.sql`);
    const partialPath = `${finalPath}.partial`;
    const tempDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'sportstore-mysql-'));
    const defaultsPath = path.join(tempDirectory, 'client.cnf');
    const defaults = [
        '[client]',
        `host=${myCnfValue(host)}`,
        `port=${port}`,
        `user=${myCnfValue(user)}`,
        `password=${myCnfValue(password)}`,
        'default-character-set=utf8mb4',
        ''
    ].join('\n');

    let stderr = '';
    let dump;
    let connection;
    try {
        connection = await mysql.createConnection({ host, port, user, password, database: dbName });
        const tableNames = ['users', 'products', 'categories', 'orders', 'order_details', 'payments', 'sessions', 'carts', 'cart_items', 'return_requests', 'reviews'];
        const recordCounts = {};
        for (const table of tableNames) {
            const [rows] = await connection.query(`SELECT COUNT(*) AS total FROM \`${table}\``);
            recordCounts[table] = Number(rows[0]?.total || 0);
        }
        await connection.end();
        connection = null;
        fs.writeFileSync(defaultsPath, defaults, { encoding: 'utf8', mode: 0o600, flag: 'wx' });
        const executable = process.env.MYSQLDUMP_PATH || 'mysqldump';
        dump = spawn(executable, [
            `--defaults-extra-file=${defaultsPath}`,
            '--single-transaction', '--quick', '--routines', '--events', '--triggers', '--no-tablespaces',
            dbName
        ], { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
        dump.stderr.on('data', chunk => { if (stderr.length < 8000) stderr += chunk.toString('utf8'); });
        const exitResult = new Promise((resolve, reject) => {
            dump.once('error', reject);
            dump.once('close', (code, signal) => resolve({ code, signal }));
        });
        const hash = crypto.createHash('sha256');
        const hashStream = new Transform({ transform(chunk, encoding, callback) { hash.update(chunk); callback(null, chunk); } });
        const output = fs.createWriteStream(partialPath, { flags: 'wx', mode: 0o600 });
        const pipelineResult = pipeline(dump.stdout, hashStream, output);
        const [{ code, signal }] = await Promise.all([exitResult, pipelineResult]);
        if (code !== 0) throw new Error(`mysqldump thất bại (${signal || `exit ${code}`}). ${stderr.trim()}`);
        const bytes = fs.statSync(partialPath).size;
        if (bytes < 100) throw new Error('Bản sao lưu trả về rỗng hoặc không hoàn chỉnh.');
        const checksum = hash.digest('hex');
        fs.renameSync(partialPath, finalPath);
        fs.writeFileSync(`${finalPath}.sha256`, `${checksum}  ${path.basename(finalPath)}\n`, { encoding: 'utf8', mode: 0o600, flag: 'wx' });
        fs.writeFileSync(`${finalPath}.manifest.json`, `${JSON.stringify({ database: dbName, createdAt: new Date().toISOString(), file: path.basename(finalPath), bytes, sha256: checksum, recordCounts }, null, 2)}\n`, { encoding: 'utf8', mode: 0o600, flag: 'wx' });
        console.log(`Đã sao lưu ${dbName}: ${path.relative(root, finalPath)} (${bytes} byte).`);
        console.log(`Số bản ghi: ${Object.entries(recordCounts).map(([name, count]) => `${name}=${count}`).join(', ')}`);
        console.log(`SHA-256: ${checksum}`);
    } catch (error) {
        if (dump && !dump.killed && dump.exitCode == null) dump.kill();
        if (fs.existsSync(partialPath)) fs.rmSync(partialPath, { force: true });
        if (fs.existsSync(finalPath)) fs.rmSync(finalPath, { force: true });
        if (fs.existsSync(`${finalPath}.sha256`)) fs.rmSync(`${finalPath}.sha256`, { force: true });
        if (fs.existsSync(`${finalPath}.manifest.json`)) fs.rmSync(`${finalPath}.manifest.json`, { force: true });
        console.error(`Không thể tạo bản sao lưu: ${error.message}`);
        process.exitCode = 1;
    } finally {
        if (connection) await connection.end().catch(() => {});
        fs.rmSync(tempDirectory, { recursive: true, force: true });
    }
}

main().catch(error => {
    console.error(`Không thể tạo bản sao lưu: ${error.message}`);
    process.exitCode = 1;
});
