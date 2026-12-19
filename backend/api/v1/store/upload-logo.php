<?php
// File: /backend/api/v1/store/upload-logo.php

// 1. Wajib login (CORS & preflight OPTIONS sudah diurus oleh index.php)
$user = AuthMiddleware::check();

if ($user['role'] !== 'owner') {
    Response::json(403, 'error', 'Hanya owner yang dapat mengupload logo');
}

$db = Database::getInstance();

// 2. Cek apakah owner ini punya toko
$stmt = $db->prepare("SELECT id FROM stores WHERE owner_id = :owner_id OR id = :store_id");
$stmt->execute(['owner_id' => $user['id'], 'store_id' => $user['store_id'] ?? 0]);
$store = $stmt->fetch();

if (!$store) {
    Response::json(404, 'error', 'Toko tidak ditemukan. Buat toko terlebih dahulu.');
}

$storeId = $store['id'];

// 3. Cek apakah ada file yang dikirim dengan key 'logo'
if (!isset($_FILES['logo']) || $_FILES['logo']['error'] !== UPLOAD_ERR_OK) {
    Response::json(400, 'error', 'Tidak ada file gambar yang diupload atau terjadi kesalahan');
}

$file = $_FILES['logo'];

// 4. Validasi Tipe File
$allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
$fileType = mime_content_type($file['tmp_name']);

if (!in_array($fileType, $allowedTypes)) {
    Response::json(400, 'error', 'Format file tidak diizinkan. Gunakan JPG, PNG, atau WEBP.');
}

// Maksimal ukuran file: 2MB
if ($file['size'] > 2 * 1024 * 1024) {
    Response::json(400, 'error', 'Ukuran gambar maksimal 2MB');
}

// 5. Siapkan direktori penyimpanan (Diperbaiki: hanya naik 3 tingkat agar tetap di dalam /backend/)
$uploadDir = __DIR__ . '/../../../uploads/' . $storeId . '/logo/';
if (!is_dir($uploadDir)) {
    // Buat foldernya kalau belum ada (777 memastikan permission aman)
    mkdir($uploadDir, 0777, true); 
}

// Buat nama file unik.
// PENTING: ekstensi DITENTUKAN dari tipe MIME yang sudah divalidasi, BUKAN dari nama file kiriman user.
// Mencegah bypass: file .php berheader magic-byte gambar bisa lolos mime_content_type,
// lalu tersimpan dengan ekstensi .php dan dieksekusi (Remote Code Execution).
$extMap = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
$extension = $extMap[$fileType];
$newFileName = 'logo_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $extension;
$destination = $uploadDir . $newFileName;

// 6. Pindahkan file dari folder sementara (tmp) ke folder tujuan
if (move_uploaded_file($file['tmp_name'], $destination)) {
    
    // Simpan path URL ke database
    $logoUrl = '/uploads/' . $storeId . '/logo/' . $newFileName;
    
    $updateStmt = $db->prepare("UPDATE stores SET logo_url = :logo_url WHERE id = :store_id");
    $updateStmt->execute([
        'logo_url' => $logoUrl,
        'store_id' => $storeId
    ]);

    Response::json(200, 'success', 'Logo berhasil diupload', [
        'logo_url' => $logoUrl
    ]);
} else {
    Response::json(500, 'error', 'Gagal menyimpan file gambar ke server. Periksa permission folder.');
}
?>