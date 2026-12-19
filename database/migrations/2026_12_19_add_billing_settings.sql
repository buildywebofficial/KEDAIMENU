CREATE TABLE IF NOT EXISTS billing_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO billing_settings (setting_key, setting_value)
VALUES (
    'bank_transfer_details',
    'Bank BCA: 1802258695 (a/n Kiky Restu Noviansyah)\nBank Mandiri: 1430027780921 (a/n KIKY RESTU NOVIANSYA)\nGoPay: 083161337565 (a/n Kiky Restu Noviansyah)\nBCA Digital / BluBCA: 007133003207 (a/n Kiky Restu Noviansyah)'
)
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);
