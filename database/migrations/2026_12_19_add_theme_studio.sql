ALTER TABLE stores
    ADD COLUMN IF NOT EXISTS theme_template VARCHAR(40) NOT NULL DEFAULT 'classic' AFTER theme_color,
    ADD COLUMN IF NOT EXISTS menu_layout VARCHAR(24) NOT NULL DEFAULT 'grid' AFTER theme_template,
    ADD COLUMN IF NOT EXISTS font_preset VARCHAR(32) NOT NULL DEFAULT 'modern' AFTER menu_layout,
    ADD COLUMN IF NOT EXISTS bg_image_url VARCHAR(255) NULL AFTER font_preset,
    ADD COLUMN IF NOT EXISTS bg_overlay_opacity TINYINT UNSIGNED NOT NULL DEFAULT 55 AFTER bg_image_url;
