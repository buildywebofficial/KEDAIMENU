<?php
// File: /backend/api/v1/store/upload-background.php

$user = AuthMiddleware::check();

if ($user['role'] !== 'owner') {
    Response::json(403, 'error', 'Hanya owner yang dapat mengubah background.');
}

$db = Database::getInstance();
$stmt = $db->prepare("SELECT id, bg_image_url FROM stores WHERE owner_id = :owner_id OR id = :store_id");
$stmt->execute(['owner_id' => $user['id'], 'store_id' => $user['store_id'] ?? 0]);
$store = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$store) {
    Response::json(404, 'error', 'Toko tidak ditemukan.');
}

$storeId = (int)$store['id'];
$method = $_SERVER['REQUEST_METHOD'];

// Handle DELETE: remove custom background
if ($method === 'DELETE') {
    if (!empty($store['bg_image_url'])) {
        $oldPath = __DIR__ . '/../../..' . $store['bg_image_url'];
        if (is_file($oldPath)) {
            @unlink($oldPath);
        }
    }
    $db->prepare("UPDATE stores SET bg_image_url = NULL WHERE id = :id")
       ->execute(['id' => $storeId]);

    Response::json(200, 'success', 'Background kustom berhasil dihapus.', [
        'bg_image_url' => null,
    ]);
}

// Handle POST: upload background image
if (!isset($_FILES['background']) || $_FILES['background']['error'] !== UPLOAD_ERR_OK) {
    Response::json(400, 'error', 'Tidak ada file gambar background yang diupload.');
}

$file = $_FILES['background'];
$allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
$fileType = mime_content_type($file['tmp_name']);

if (!in_array($fileType, $allowedTypes, true)) {
    Response::json(400, 'error', 'Format file tidak diizinkan. Gunakan JPG, PNG, atau WEBP.');
}

if ($file['size'] > 3 * 1024 * 1024) {
    Response::json(400, 'error', 'Ukuran gambar background maksimal 3MB.');
}

$uploadDir = __DIR__ . '/../../../uploads/' . $storeId . '/bg/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

$extMap = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
$extension = $extMap[$fileType];
$newFileName = 'bg_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $extension;
$destination = $uploadDir . $newFileName;

if (move_uploaded_file($file['tmp_name'], $destination)) {
    // Cleanup old background file if exists
    if (!empty($store['bg_image_url'])) {
        $oldPath = __DIR__ . '/../../..' . $store['bg_image_url'];
        if (is_file($oldPath)) {
            @unlink($oldPath);
        }
    }

    $bgUrl = '/uploads/' . $storeId . '/bg/' . $newFileName;
    $db->prepare("UPDATE stores SET bg_image_url = :bg_url WHERE id = :id")
       ->execute(['bg_url' => $bgUrl, 'id' => $storeId]);

    Response::json(200, 'success', 'Background kustom berhasil diupload.', [
        'bg_image_url' => $bgUrl,
    ]);
} else {
    Response::json(500, 'error', 'Gagal menyimpan file background ke server.');
}
