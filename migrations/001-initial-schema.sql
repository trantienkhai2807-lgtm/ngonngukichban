CREATE TABLE IF NOT EXISTS schema_migrations (
    version VARCHAR(100) NOT NULL PRIMARY KEY,
    applied_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS store_write_lock (
    id TINYINT UNSIGNED NOT NULL PRIMARY KEY
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(80) NOT NULL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(254) NOT NULL,
    phone VARCHAR(30) NOT NULL DEFAULT '',
    role VARCHAR(20) NOT NULL,
    password_salt VARCHAR(128) NOT NULL,
    password_hash VARCHAR(256) NOT NULL,
    active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME(3) NULL,
    updated_at DATETIME(3) NULL,
    UNIQUE KEY uq_users_email (email),
    KEY ix_users_role_active (role, active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categories (
    id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME(3) NULL,
    updated_at DATETIME(3) NULL,
    UNIQUE KEY uq_categories_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS products (
    id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
    category_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(200) NOT NULL,
    sport VARCHAR(120) NOT NULL DEFAULT '',
    brand VARCHAR(120) NOT NULL DEFAULT '',
    price DECIMAL(12,2) NOT NULL,
    sale_price DECIMAL(12,2) NOT NULL DEFAULT 0,
    stock INT UNSIGNED NOT NULL DEFAULT 0,
    unit VARCHAR(40) NOT NULL DEFAULT 'Cái',
    image TEXT NOT NULL,
    image_fallback VARCHAR(500) NOT NULL DEFAULT '',
    description TEXT NOT NULL,
    specs TEXT NOT NULL,
    active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME(3) NULL,
    updated_at DATETIME(3) NULL,
    CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    KEY ix_products_category_active (category_id, active),
    KEY ix_products_price (price),
    FULLTEXT KEY ft_products_search (name, brand, sport, description, specs)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS product_options (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT UNSIGNED NOT NULL,
    option_type VARCHAR(12) NOT NULL,
    option_value VARCHAR(80) NOT NULL,
    sort_order INT UNSIGNED NOT NULL DEFAULT 0,
    CONSTRAINT fk_product_options_product FOREIGN KEY (product_id) REFERENCES products(id) ON UPDATE CASCADE ON DELETE CASCADE,
    UNIQUE KEY uq_product_option (product_id, option_type, option_value),
    KEY ix_product_options_type (product_id, option_type, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sessions (
    id VARCHAR(80) NOT NULL PRIMARY KEY,
    user_id VARCHAR(80) NOT NULL,
    token_hash CHAR(64) NOT NULL,
    expires_at DATETIME(3) NOT NULL,
    CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON UPDATE CASCADE ON DELETE CASCADE,
    UNIQUE KEY uq_sessions_token_hash (token_hash),
    KEY ix_sessions_expiry (expires_at),
    KEY ix_sessions_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS addresses (
    id VARCHAR(100) NOT NULL PRIMARY KEY,
    user_id VARCHAR(80) NOT NULL,
    name VARCHAR(120) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    address VARCHAR(500) NOT NULL,
    is_default TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME(3) NULL,
    CONSTRAINT fk_addresses_user FOREIGN KEY (user_id) REFERENCES users(id) ON UPDATE CASCADE ON DELETE CASCADE,
    KEY ix_addresses_user_default (user_id, is_default)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS promotions (
    id VARCHAR(100) NOT NULL PRIMARY KEY,
    name VARCHAR(180) NOT NULL,
    code VARCHAR(60) NULL,
    discount DECIMAL(5,2) NOT NULL,
    type VARCHAR(30) NOT NULL,
    scope_type VARCHAR(20) NOT NULL DEFAULT 'store',
    category_id BIGINT UNSIGNED NULL,
    category_snapshot VARCHAR(120) NOT NULL DEFAULT '',
    product_id BIGINT UNSIGNED NULL,
    product_id_snapshot VARCHAR(80) NOT NULL DEFAULT '',
    limit_count INT UNSIGNED NOT NULL DEFAULT 0,
    used_count INT UNSIGNED NOT NULL DEFAULT 0,
    active TINYINT(1) NOT NULL DEFAULT 1,
    start_at DATETIME(3) NULL,
    end_at DATETIME(3) NULL,
    created_at DATETIME(3) NULL,
    CONSTRAINT fk_promotions_category FOREIGN KEY (category_id) REFERENCES categories(id) ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_promotions_product FOREIGN KEY (product_id) REFERENCES products(id) ON UPDATE CASCADE ON DELETE SET NULL,
    UNIQUE KEY uq_promotions_code (code),
    KEY ix_promotions_active_time (active, start_at, end_at),
    KEY ix_promotions_category (category_id),
    KEY ix_promotions_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS banners (
    id VARCHAR(100) NOT NULL PRIMARY KEY,
    active TINYINT(1) NOT NULL DEFAULT 1,
    eyebrow VARCHAR(200) NOT NULL DEFAULT '',
    title VARCHAR(300) NOT NULL,
    subtitle TEXT NOT NULL,
    cta_label VARCHAR(100) NOT NULL DEFAULT '',
    cta_url VARCHAR(500) NOT NULL DEFAULT '',
    image TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS carts (
    customer_id VARCHAR(80) NOT NULL PRIMARY KEY,
    updated_at DATETIME(3) NULL,
    CONSTRAINT fk_carts_customer FOREIGN KEY (customer_id) REFERENCES users(id) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cart_items (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    customer_id VARCHAR(80) NOT NULL,
    product_id BIGINT UNSIGNED NULL,
    product_id_snapshot VARCHAR(80) NOT NULL,
    client_item_id VARCHAR(100) NOT NULL DEFAULT '',
    product_name_snapshot VARCHAR(200) NOT NULL DEFAULT '',
    unit_price_snapshot DECIMAL(12,2) NOT NULL DEFAULT 0,
    quantity INT UNSIGNED NOT NULL,
    size VARCHAR(80) NOT NULL DEFAULT '',
    color VARCHAR(80) NOT NULL DEFAULT '',
    CONSTRAINT fk_cart_items_cart FOREIGN KEY (customer_id) REFERENCES carts(customer_id) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_cart_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON UPDATE CASCADE ON DELETE SET NULL,
    UNIQUE KEY uq_cart_line (customer_id, product_id_snapshot, size, color),
    KEY ix_cart_items_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(100) NOT NULL PRIMARY KEY,
    user_id VARCHAR(80) NULL,
    customer_email VARCHAR(254) NOT NULL DEFAULT '',
    recipient_name VARCHAR(120) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    address VARCHAR(500) NOT NULL,
    payment_method VARCHAR(20) NOT NULL,
    status VARCHAR(40) NOT NULL,
    subtotal DECIMAL(12,2) NOT NULL,
    discount DECIMAL(12,2) NOT NULL DEFAULT 0,
    voucher_code VARCHAR(60) NOT NULL DEFAULT '',
    total DECIMAL(12,2) NOT NULL,
    stock_deducted TINYINT(1) NOT NULL DEFAULT 0,
    stock_restored TINYINT(1) NOT NULL DEFAULT 0,
    confirmed_at DATETIME(3) NULL,
    confirmed_by VARCHAR(120) NOT NULL DEFAULT '',
    completed_at DATETIME(3) NULL,
    created_at DATETIME(3) NULL,
    updated_at DATETIME(3) NULL,
    idempotency_key VARCHAR(100) NULL,
    request_hash CHAR(64) NULL,
    CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON UPDATE CASCADE ON DELETE SET NULL,
    UNIQUE KEY uq_orders_idempotency (idempotency_key),
    KEY ix_orders_user_created (user_id, created_at),
    KEY ix_orders_status_created (status, created_at),
    KEY ix_orders_customer_email (customer_email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_details (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(100) NOT NULL,
    line_number INT UNSIGNED NOT NULL,
    product_id BIGINT UNSIGNED NULL,
    product_id_snapshot VARCHAR(80) NOT NULL,
    product_name_snapshot VARCHAR(200) NOT NULL,
    unit_price DECIMAL(12,2) NOT NULL,
    quantity INT UNSIGNED NOT NULL,
    size VARCHAR(80) NOT NULL DEFAULT '',
    color VARCHAR(80) NOT NULL DEFAULT '',
    CONSTRAINT fk_order_details_order FOREIGN KEY (order_id) REFERENCES orders(id) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_order_details_product FOREIGN KEY (product_id) REFERENCES products(id) ON UPDATE CASCADE ON DELETE SET NULL,
    UNIQUE KEY uq_order_detail_line (order_id, line_number),
    KEY ix_order_details_product (product_id),
    KEY ix_order_details_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_status_history (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(100) NOT NULL,
    sequence_no INT UNSIGNED NOT NULL,
    status VARCHAR(40) NOT NULL,
    changed_at DATETIME(3) NOT NULL,
    changed_by VARCHAR(120) NOT NULL DEFAULT '',
    CONSTRAINT fk_order_history_order FOREIGN KEY (order_id) REFERENCES orders(id) ON UPDATE CASCADE ON DELETE CASCADE,
    UNIQUE KEY uq_order_history_sequence (order_id, sequence_no),
    KEY ix_order_history_order_time (order_id, changed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS payments (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(100) NOT NULL,
    method VARCHAR(20) NOT NULL,
    status VARCHAR(80) NOT NULL,
    qr_url TEXT NULL,
    bank VARCHAR(40) NOT NULL DEFAULT '',
    account_no VARCHAR(40) NOT NULL DEFAULT '',
    account_name VARCHAR(100) NOT NULL DEFAULT '',
    note VARCHAR(500) NOT NULL DEFAULT '',
    created_at DATETIME(3) NULL,
    updated_at DATETIME(3) NULL,
    CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders(id) ON UPDATE CASCADE ON DELETE CASCADE,
    UNIQUE KEY uq_payments_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS return_requests (
    id VARCHAR(100) NOT NULL PRIMARY KEY,
    order_id VARCHAR(100) NOT NULL,
    customer_id VARCHAR(80) NULL,
    customer_email VARCHAR(254) NOT NULL DEFAULT '',
    customer_name VARCHAR(120) NOT NULL DEFAULT '',
    product_id BIGINT UNSIGNED NULL,
    product_id_snapshot VARCHAR(80) NOT NULL,
    product_name_snapshot VARCHAR(200) NOT NULL,
    quantity INT UNSIGNED NOT NULL,
    reason VARCHAR(500) NOT NULL,
    status VARCHAR(40) NOT NULL,
    staff_note VARCHAR(500) NOT NULL DEFAULT '',
    created_at DATETIME(3) NULL,
    updated_at DATETIME(3) NULL,
    CONSTRAINT fk_returns_order FOREIGN KEY (order_id) REFERENCES orders(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_returns_customer FOREIGN KEY (customer_id) REFERENCES users(id) ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_returns_product FOREIGN KEY (product_id) REFERENCES products(id) ON UPDATE CASCADE ON DELETE SET NULL,
    KEY ix_returns_customer (customer_id, created_at),
    KEY ix_returns_status (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS support_tickets (
    id VARCHAR(100) NOT NULL PRIMARY KEY,
    customer_token CHAR(48) NOT NULL,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(254) NOT NULL DEFAULT '',
    status VARCHAR(40) NOT NULL,
    created_at DATETIME(3) NULL,
    updated_at DATETIME(3) NULL,
    UNIQUE KEY uq_support_ticket_token (customer_token),
    KEY ix_support_tickets_status_updated (status, updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS support_messages (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    ticket_id VARCHAR(100) NOT NULL,
    sequence_no INT UNSIGNED NOT NULL,
    role VARCHAR(20) NOT NULL,
    message_text TEXT NOT NULL,
    created_at DATETIME(3) NULL,
    CONSTRAINT fk_support_messages_ticket FOREIGN KEY (ticket_id) REFERENCES support_tickets(id) ON UPDATE CASCADE ON DELETE CASCADE,
    UNIQUE KEY uq_support_message_sequence (ticket_id, sequence_no),
    KEY ix_support_messages_ticket_time (ticket_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS analytics_events (
    id VARCHAR(100) NOT NULL PRIMARY KEY,
    event_type VARCHAR(60) NOT NULL,
    product_id BIGINT UNSIGNED NULL,
    product_id_snapshot VARCHAR(80) NOT NULL DEFAULT '',
    quantity INT UNSIGNED NOT NULL DEFAULT 0,
    session_hash CHAR(64) NOT NULL DEFAULT '',
    occurred_at DATETIME(3) NOT NULL,
    CONSTRAINT fk_analytics_product FOREIGN KEY (product_id) REFERENCES products(id) ON UPDATE CASCADE ON DELETE SET NULL,
    KEY ix_analytics_type_time (event_type, occurred_at),
    KEY ix_analytics_session (session_hash, occurred_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS reviews (
    id VARCHAR(100) NOT NULL PRIMARY KEY,
    user_id VARCHAR(80) NULL,
    product_id BIGINT UNSIGNED NOT NULL,
    reviewer_name VARCHAR(120) NOT NULL,
    rating TINYINT UNSIGNED NOT NULL,
    comment_text TEXT NOT NULL,
    created_at DATETIME(3) NOT NULL,
    CONSTRAINT fk_reviews_user FOREIGN KEY (user_id) REFERENCES users(id) ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_reviews_product FOREIGN KEY (product_id) REFERENCES products(id) ON UPDATE CASCADE ON DELETE CASCADE,
    KEY ix_reviews_product_time (product_id, created_at),
    KEY ix_reviews_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS data_import_runs (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    source_name VARCHAR(255) NOT NULL,
    source_sha256 CHAR(64) NOT NULL,
    source_counts JSON NOT NULL,
    imported_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    UNIQUE KEY uq_data_import_source_hash (source_sha256)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
