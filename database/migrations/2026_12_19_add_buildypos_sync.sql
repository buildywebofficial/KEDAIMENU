ALTER TABLE stores
    ADD COLUMN IF NOT EXISTS sync_mode ENUM('standalone','buildypos_linked') NOT NULL DEFAULT 'standalone' AFTER status,
    ADD COLUMN IF NOT EXISTS buildypos_tenant_id VARCHAR(100) NULL AFTER sync_mode,
    ADD COLUMN IF NOT EXISTS buildypos_tenant_domain VARCHAR(191) NULL AFTER buildypos_tenant_id,
    ADD COLUMN IF NOT EXISTS buildypos_sync_secret VARCHAR(128) NULL AFTER buildypos_tenant_domain,
    ADD COLUMN IF NOT EXISTS last_synced_at DATETIME NULL AFTER buildypos_sync_secret;

ALTER TABLE menu_categories
    ADD COLUMN IF NOT EXISTS external_category_id BIGINT NULL AFTER store_id;

ALTER TABLE menu_items
    ADD COLUMN IF NOT EXISTS external_product_id BIGINT NULL AFTER store_id;

ALTER TABLE orders
    ADD COLUMN IF NOT EXISTS external_order_code VARCHAR(64) NULL AFTER status;
