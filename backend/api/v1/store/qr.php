<?php
// File: /backend/api/v1/store/qr.php

$user = AuthMiddleware::check();
$db = Database::getInstance();

if ($user['role'] !== 'owner') {
    Response::json(403, 'error', 'Akses ditolak.');
}

$stmt = $db->prepare("SELECT id, name, slogan, subdomain, logo_url, theme_color, theme_template, menu_layout, font_preset, bg_image_url, bg_overlay_opacity, order_online_enabled, sync_mode, buildypos_tenant_id, buildypos_tenant_domain, last_synced_at FROM stores WHERE owner_id = :owner_id OR id = :store_id");
$stmt->execute(['owner_id' => $user['id'], 'store_id' => $user['store_id'] ?? 0]);
$store = $stmt->fetch();

if (!$store) {
    Response::json(404, 'error', 'Toko tidak ditemukan.');
}

$storeUrl = "https://{$store['subdomain']}.kedaimenu.pro";

// --- MENGUBAH LOGO MENJADI BASE64 ---
$logoBase64 = null;
if (!empty($store['logo_url'])) {
    // Menentukan jalur fisik berkas di dalam server
    $physicalPath = __DIR__ . '/../../..' . $store['logo_url'];
    
    if (file_exists($physicalPath)) {
        // Membaca file dan mengubahnya menjadi format Data URI Base64
        $fileType = mime_content_type($physicalPath);
        $imgData = file_get_contents($physicalPath);
        $logoBase64 = 'data:' . $fileType . ';base64,' . base64_encode($imgData);
    }
}

$subStmt = $db->prepare("SELECT plan, status, end_date, grace_ends_at FROM subscriptions WHERE store_id = :sid ORDER BY id DESC LIMIT 1");
$subStmt->execute(['sid' => $store['id']]);
$subInfo = $subStmt->fetch(PDO::FETCH_ASSOC) ?: null;
if ($subInfo) {
    $subInfo['days_left'] = (int)ceil((strtotime($subInfo['end_date']) - time()) / 86400);
}

Response::json(200, 'success', 'Berhasil', [
    'store_name' => $store['name'],
    'slogan' => $store['slogan'] ?? '',
    'theme_color' => $store['theme_color'] ?? '#BB7A46',
    'theme_template' => $store['theme_template'] ?? 'classic',
    'menu_layout' => $store['menu_layout'] ?? 'grid',
    'font_preset' => $store['font_preset'] ?? 'modern',
    'bg_image_url' => $store['bg_image_url'] ?? null,
    'bg_overlay_opacity' => isset($store['bg_overlay_opacity']) ? (int)$store['bg_overlay_opacity'] : 55,
    'order_online_enabled' => isset($store['order_online_enabled']) ? (int)$store['order_online_enabled'] : 1,
    'store_url' => $storeUrl,
    'logo_url' => $store['logo_url'],
    'logo_base64' => $logoBase64,
    'sync_mode' => $store['sync_mode'] ?? 'standalone',
    'buildypos_tenant_id' => $store['buildypos_tenant_id'] ?? null,
    'buildypos_tenant_domain' => $store['buildypos_tenant_domain'] ?? null,
    'last_synced_at' => $store['last_synced_at'] ?? null,
    'subscription' => $subInfo
]);
?>