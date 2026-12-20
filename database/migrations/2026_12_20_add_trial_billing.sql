ALTER TABLE stores
    MODIFY COLUMN status ENUM('active','inactive','suspended') NOT NULL DEFAULT 'active';

ALTER TABLE users
    MODIFY COLUMN role ENUM('owner','staff','superadmin') NOT NULL DEFAULT 'owner';

ALTER TABLE subscriptions
    MODIFY COLUMN plan ENUM('trial','basic','pro','vip') NOT NULL DEFAULT 'trial',
    MODIFY COLUMN status ENUM('trial','active','grace','suspended','expired') NOT NULL DEFAULT 'trial',
    MODIFY COLUMN start_date DATETIME NOT NULL,
    MODIFY COLUMN end_date DATETIME NOT NULL,
    ADD COLUMN IF NOT EXISTS billing_cycle VARCHAR(16) NOT NULL DEFAULT 'monthly' AFTER status,
    ADD COLUMN IF NOT EXISTS grace_ends_at DATETIME NULL AFTER end_date,
    ADD COLUMN IF NOT EXISTS suspended_at DATETIME NULL AFTER grace_ends_at,
    ADD COLUMN IF NOT EXISTS reminder_h7_sent_at DATETIME NULL AFTER suspended_at,
    ADD COLUMN IF NOT EXISTS reminder_h3_sent_at DATETIME NULL AFTER reminder_h7_sent_at,
    ADD COLUMN IF NOT EXISTS reminder_h1_sent_at DATETIME NULL AFTER reminder_h3_sent_at;

CREATE TABLE IF NOT EXISTS payment_submissions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    store_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    plan VARCHAR(32) NOT NULL DEFAULT 'pro',
    billing_cycle ENUM('monthly','yearly') NOT NULL DEFAULT 'monthly',
    amount DECIMAL(15,2) NOT NULL DEFAULT 29000.00,
    proof_url VARCHAR(255) NOT NULL,
    notes VARCHAR(255) NULL,
    status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
    reject_reason VARCHAR(255) NULL,
    reviewed_by BIGINT NULL,
    reviewed_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_ps_store (store_id),
    KEY idx_ps_status (status),
    CONSTRAINT fk_ps_store FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
