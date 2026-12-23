ALTER TABLE users
    ADD COLUMN email_verified_at DATETIME(3) NULL,
    ADD COLUMN email_verification_token_hash CHAR(64) NULL,
    ADD COLUMN email_verification_expires_at DATETIME(3) NULL,
    ADD COLUMN password_reset_token_hash CHAR(64) NULL,
    ADD COLUMN password_reset_expires_at DATETIME(3) NULL,
    ADD UNIQUE KEY uq_users_email_verification_token (email_verification_token_hash),
    ADD UNIQUE KEY uq_users_password_reset_token (password_reset_token_hash);

UPDATE users SET email_verified_at = COALESCE(created_at, CURRENT_TIMESTAMP(3)) WHERE email_verified_at IS NULL;
