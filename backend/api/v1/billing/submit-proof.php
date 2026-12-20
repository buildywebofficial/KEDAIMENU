<?php
// File: /backend/api/v1/billing/submit-proof.php

$user = AuthMiddleware::check();
if ($user['role'] !== 'owner') {
    Response::json(403, 'error', 'Hanya owner yang dapat mengirim bukti pembayaran.');
}

$db = Database::getInstance();
$storeStmt = $db->prepare("SELECT id, name FROM stores WHERE owner_id = :owner_id OR id = :store_id LIMIT 1");
$storeStmt->execute(['owner_id' => $user['id'], 'store_id' => $user['store_id'] ?? 0]);
$store = $storeStmt->fetch(PDO::FETCH_ASSOC);

if (!$store) {
    Response::json(404, 'error', 'Toko tidak ditemukan.');
}
$storeId = (int)$store['id'];

$cycle = ($_POST['billing_cycle'] ?? 'monthly') === 'yearly' ? 'yearly' : 'monthly';
$amount = $cycle === 'yearly' ? 290000 : 29000;
$notes = trim((string)($_POST['notes'] ?? ''));

if (!isset($_FILES['proof']) || $_FILES['proof']['error'] !== UPLOAD_ERR_OK) {
    Response::json(400, 'error', 'File bukti transfer wajib diupload.');
}

$file = $_FILES['proof'];
$allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
$fileType = mime_content_type($file['tmp_name']);
if (!in_array($fileType, $allowedTypes, true)) {
    Response::json(400, 'error', 'Format bukti transfer harus JPG, PNG, atau WEBP.');
}
if ($file['size'] > 3 * 1024 * 1024) {
    Response::json(400, 'error', 'Ukuran bukti transfer maksimal 3MB.');
}

$uploadDir = __DIR__ . '/../../../uploads/' . $storeId . '/billing/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

$extMap = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
$fileName = 'proof_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $extMap[$fileType];
$dest = $uploadDir . $fileName;

if (!move_uploaded_file($file['tmp_name'], $dest)) {
    Response::json(500, 'error', 'Gagal menyimpan file bukti transfer.');
}

$proofUrl = '/uploads/' . $storeId . '/billing/' . $fileName;

$ins = $db->prepare("
    INSERT INTO payment_submissions (store_id, user_id, plan, billing_cycle, amount, proof_url, notes, status)
    VALUES (:sid, :uid, 'pro', :cycle, :amount, :proof_url, :notes, 'pending')
");
$ins->execute([
    'sid' => $storeId,
    'uid' => $user['id'],
    'cycle' => $cycle,
    'amount' => $amount,
    'proof_url' => $proofUrl,
    'notes' => $notes !== '' ? $notes : null,
]);

Response::json(201, 'success', 'Bukti transfer berhasil dikirim! Menunggu verifikasi admin.', [
    'submission_id' => (int)$db->lastInsertId(),
    'billing_cycle' => $cycle,
    'amount' => $amount,
    'proof_url' => $proofUrl,
    'status' => 'pending',
]);
