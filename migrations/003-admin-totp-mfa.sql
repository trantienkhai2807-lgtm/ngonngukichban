ALTER TABLE users
    ADD COLUMN mfa_enabled TINYINT(1) NOT NULL DEFAULT 0,
    ADD COLUMN mfa_secret_encrypted VARCHAR(512) NULL,
    ADD COLUMN mfa_pending_secret_encrypted VARCHAR(512) NULL,
    ADD COLUMN mfa_recovery_code_hashes JSON NULL,
    ADD COLUMN mfa_last_used_step BIGINT NULL;
