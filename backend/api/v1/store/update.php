<?php
// File: /backend/api/v1/store/update.php

$user = AuthMiddleware::check();

if ($user['role'] !== 'owner') {
    Response::json(403, 'error', 'Akses ditolak. Hanya owner yang diizinkan.');
}

$db = Database::getInstance();
$data = json_decode(file_get_contents("php://input"));

if (!isset($data->store_id) || empty($data->store_id)) {
    Response::json(400, 'error', 'ID Toko (store_id) wajib disertakan.');
}

$store_id = (int)$data->store_id;
$name = isset($data->name) ? htmlspecialchars(strip_tags($data->name)) : null;
$slogan = isset($data->slogan) ? htmlspecialchars(strip_tags($data->slogan)) : null;
$theme_color = isset($data->theme_color) ? htmlspecialchars(strip_tags($data->theme_color)) : null;
$order_online_enabled = isset($data->order_online_enabled) ? (int)$data->order_online_enabled : 0;

$allowedTemplates = ['classic', 'neo_retro', 'y2k_street', 'modern_groovy', 'dark_editorial', 'japanese_fusion', 'moody_photo', 'cobalt_cafe', 'retro_poster', 'chalk_zine'];
$allowedLayouts = ['grid', 'list', 'photo_focus'];
$allowedFonts = ['modern', 'retro', 'y2k', 'groovy', 'editorial', 'japanese', 'luxury', 'poster_script', 'zine_brush'];

$theme_template = isset($data->theme_template) && in_array($data->theme_template, $allowedTemplates, true)
    ? $data->theme_template
    : null;
$menu_layout = isset($data->menu_layout) && in_array($data->menu_layout, $allowedLayouts, true)
    ? $data->menu_layout
    : null;
$font_preset = isset($data->font_preset) && in_array($data->font_preset, $allowedFonts, true)
    ? $data->font_preset
    : null;
$bg_overlay_opacity = isset($data->bg_overlay_opacity)
    ? max(0, min(90, (int)$data->bg_overlay_opacity))
    : null;

try {
    $stmtCheck = $db->prepare("SELECT id FROM stores WHERE id = :id AND (owner_id = :owner_id OR id = :user_store_id)");
    $stmtCheck->execute(['id' => $store_id, 'owner_id' => $user['id'], 'user_store_id' => $user['store_id'] ?? 0]);
    if (!$stmtCheck->fetch()) {
        Response::json(403, 'error', 'Toko tidak valid atau Anda tidak memiliki akses ke toko ini.');
    }

    $query = "UPDATE stores SET
                name = COALESCE(:name, name),
                slogan = COALESCE(:slogan, slogan),
                theme_color = COALESCE(:theme_color, theme_color),
                theme_template = COALESCE(:theme_template, theme_template),
                menu_layout = COALESCE(:menu_layout, menu_layout),
                font_preset = COALESCE(:font_preset, font_preset),
                bg_overlay_opacity = COALESCE(:bg_overlay_opacity, bg_overlay_opacity),
                order_online_enabled = :order_online_enabled
              WHERE id = :store_id";

    $stmt = $db->prepare($query);
    $stmt->execute([
        'name' => $name,
        'slogan' => $slogan,
        'theme_color' => $theme_color,
        'theme_template' => $theme_template,
        'menu_layout' => $menu_layout,
        'font_preset' => $font_preset,
        'bg_overlay_opacity' => $bg_overlay_opacity,
        'order_online_enabled' => $order_online_enabled,
        'store_id' => $store_id,
    ]);

    Response::json(200, 'success', 'Pengaturan toko berhasil diperbarui.');
} catch (Exception $e) {
    Response::json(500, 'error', 'Gagal memperbarui pengaturan toko: ' . $e->getMessage());
}
