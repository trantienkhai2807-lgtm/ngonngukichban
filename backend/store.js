if (process.env.NODE_ENV === 'test' && process.env.SPORTSTORE_DATA_FILE) {
    module.exports = require('./file-store');
} else {
    module.exports = require('./mysql-store');
}
