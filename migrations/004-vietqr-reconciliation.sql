ALTER TABLE payments
    ADD COLUMN sepay_transaction_id CHAR(36) NULL,
    ADD COLUMN sepay_paid_at DATETIME(3) NULL,
    ADD UNIQUE KEY uq_payments_sepay_transaction (sepay_transaction_id);
