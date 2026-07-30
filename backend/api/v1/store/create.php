<?php
// File: /backend/api/v1/store/create.php

// 1. Amankan endpoint ini! Hanya user yang sudah login (punya token) yang bisa akses
$user = AuthMiddleware::check();

// Pastikan hanya role 'owner' yang bisa membuat toko
if ($user['role'] !== 'owner') {
    Response::json(403, 'error', 'Hanya owner yang dapat membuat toko');
}

$data = json_decode(file_get_contents("php://input"), true);

if (empty($data['name']) || empty($data['subdomain']) || empty($data['category_id'])) {
    Response::json(400, 'error', 'Nama toko, subdomain, dan kategori wajib diisi');
}

$subdomain = strtolower(trim($data['subdomain']));

// 2. Validasi format subdomain (hanya huruf dan angka, tanpa spasi/simbol)
if (!preg_match('/^[a-z0-9]+$/', $subdomain)) {
    Response::json(400, 'error', 'Subdomain hanya boleh berisi huruf kecil dan angka tanpa spasi');
}

// 3. Validasi Blacklist (Reserved Words) sesuai Blueprint
$reserved = ['www', 'api', 'app', 'admin', 'mail', 'cdn'];
if (in_array($subdomain, $reserved)) {
    Response::json(400, 'error', 'Subdomain ini tidak dapat digunakan (reserved)');
}

$db = Database::getInstance();

// 4. Cek apakah owner ini sudah punya toko sebelumnya (1 akun = 1 toko untuk MVP)
$stmt = $db->prepare("SELECT id FROM stores WHERE owner_id = :owner_id");
$stmt->execute(['owner_id' => $user['id']]);
if ($stmt->fetch()) {
    Response::json(400, 'error', 'Anda sudah memiliki toko yang terdaftar');
}

// 5. Cek apakah subdomain sudah dipakai oleh orang lain
$stmt = $db->prepare("SELECT id FROM stores WHERE subdomain = :subdomain");
$stmt->execute(['subdomain' => $subdomain]);
if ($stmt->fetch()) {
    Response::json(400, 'error', 'Subdomain sudah digunakan, silakan pilih yang lain');
}

// 6. Cek apakah category_id yang dipilih valid (ada di database)
$stmt = $db->prepare("SELECT id FROM store_categories WHERE id = :category_id");
$stmt->execute(['category_id' => $data['category_id']]);
if (!$stmt->fetch()) {
    Response::json(400, 'error', 'Kategori toko tidak valid');
}

// 7. Simpan toko baru ke database
$stmt = $db->prepare("INSERT INTO stores (owner_id, category_id, name, subdomain, status) VALUES (:owner_id, :category_id, :name, :subdomain, 'active')");
$stmt->execute([
    'owner_id' => $user['id'],
    'category_id' => $data['category_id'],
    'name' => $data['name'],
    'subdomain' => $subdomain
]);

// Ambil ID toko yang baru saja dibuat
$newStoreId = $db->lastInsertId();

Response::json(201, 'success', 'Toko berhasil dibuat!', [
    'store_id' => $newStoreId,
    'subdomain' => $subdomain,
    'url' => "http://{$subdomain}.kedaimenu.test"
]);
?>