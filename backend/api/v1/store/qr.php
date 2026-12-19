<?php
// File: /backend/api/v1/store/qr.php

$user = AuthMiddleware::check();
$db = Database::getInstance();

if ($user['role'] !== 'owner') {
    Response::json(403, 'error', 'Akses ditolak.');
}

$stmt = $db->prepare("SELECT name, subdomain, logo_url, sync_mode, buildypos_tenant_id, buildypos_tenant_domain, last_synced_at FROM stores WHERE owner_id = :owner_id");
$stmt->execute(['owner_id' => $user['id']]);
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

Response::json(200, 'success', 'Berhasil', [
    'store_name' => $store['name'],
    'store_url' => $storeUrl,
    'logo_url' => $store['logo_url'],
    'logo_base64' => $logoBase64,
    'sync_mode' => $store['sync_mode'] ?? 'standalone',
    'buildypos_tenant_id' => $store['buildypos_tenant_id'] ?? null,
    'buildypos_tenant_domain' => $store['buildypos_tenant_domain'] ?? null,
    'last_synced_at' => $store['last_synced_at'] ?? null
]);
?>