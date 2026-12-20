<?php
// File: /backend/api/v1/auth/register.php

$data = json_decode(file_get_contents("php://input"), true) ?: [];

$name = trim((string)($data['name'] ?? ''));
$email = strtolower(trim((string)($data['email'] ?? '')));
$password = (string)($data['password'] ?? '');
$storeName = trim((string)($data['store_name'] ?? ''));
$rawSubdomain = strtolower(trim((string)($data['subdomain'] ?? '')));
$subdomain = preg_replace('/[^a-z0-9-]/', '', $rawSubdomain);

if ($name === '' || $email === '' || $password === '' || $storeName === '' || $subdomain === '') {
    Response::json(400, 'error', 'Nama, email, password, nama kedai, dan subdomain wajib diisi.');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    Response::json(400, 'error', 'Format email tidak valid.');
}

if (strlen($password) < 6) {
    Response::json(400, 'error', 'Password minimal 6 karakter.');
}

$reserved = ['www', 'api', 'dashboard', 'admin', 'menu', 'mail', 'smtp', 'ftp', 'app', 'billing'];
if (strlen($subdomain) < 3 || strlen($subdomain) > 40 || in_array($subdomain, $reserved, true)) {
    Response::json(400, 'error', 'Subdomain tidak valid atau tidak tersedia (minimal 3 karakter huruf/angka).');
}

$db = Database::getInstance();

$stmt = $db->prepare("SELECT id FROM users WHERE email = :email LIMIT 1");
$stmt->execute(['email' => $email]);
if ($stmt->fetch()) {
    Response::json(400, 'error', 'Email sudah terdaftar. Silakan login atau gunakan email lain.');
}

$subStmt = $db->prepare("SELECT id FROM stores WHERE subdomain = :sub LIMIT 1");
$subStmt->execute(['sub' => $subdomain]);
if ($subStmt->fetch()) {
    Response::json(400, 'error', 'Subdomain sudah dipakai kedai lain. Pilih nama subdomain lain.');
}

try {
    $db->beginTransaction();

    $passwordHash = password_hash($password, PASSWORD_BCRYPT);
    $insUser = $db->prepare("INSERT INTO users (name, email, password_hash, role, store_id) VALUES (:name, :email, :pass, 'owner', NULL)");
    $insUser->execute([
        'name' => $name,
        'email' => $email,
        'pass' => $passwordHash,
    ]);
    $userId = (int)$db->lastInsertId();

    // Ensure valid store_categories.id
    $catId = $db->query("SELECT id FROM store_categories ORDER BY id ASC LIMIT 1")->fetchColumn();
    if (!$catId) {
        $db->exec("INSERT INTO store_categories (name) VALUES ('Cafe & Resto')");
        $catId = (int)$db->lastInsertId();
    } else {
        $catId = (int)$catId;
    }

    $insStore = $db->prepare("
        INSERT INTO stores (owner_id, category_id, name, slogan, subdomain, theme_color, order_online_enabled, status, sync_mode)
        VALUES (:owner_id, :cat_id, :name, :slogan, :subdomain, '#BB7A46', 1, 'active', 'standalone')
    ");
    $insStore->execute([
        'owner_id' => $userId,
        'cat_id' => $catId,
        'name' => $storeName,
        'slogan' => 'Selamat datang di ' . $storeName,
        'subdomain' => $subdomain,
    ]);
    $storeId = (int)$db->lastInsertId();

    $db->prepare("UPDATE users SET store_id = :sid WHERE id = :uid")
       ->execute(['sid' => $storeId, 'uid' => $userId]);

    // Start 30-day Free Trial (+ 7-day grace period after trial ends)
    $now = new DateTimeImmutable('now');
    $trialEnd = $now->modify('+30 days');
    $graceEnd = $trialEnd->modify('+7 days');

    $insSub = $db->prepare("
        INSERT INTO subscriptions (store_id, plan, status, billing_cycle, start_date, end_date, grace_ends_at)
        VALUES (:sid, 'trial', 'trial', 'monthly', :start_date, :end_date, :grace_ends_at)
    ");
    $insSub->execute([
        'sid' => $storeId,
        'start_date' => $now->format('Y-m-d H:i:s'),
        'end_date' => $trialEnd->format('Y-m-d H:i:s'),
        'grace_ends_at' => $graceEnd->format('Y-m-d H:i:s'),
    ]);

    $db->commit();

    $userObj = [
        'id' => $userId,
        'name' => $name,
        'email' => $email,
        'role' => 'owner',
        'store_id' => $storeId,
    ];
    $token = Auth::generateToken($userObj);

    Response::json(201, 'success', 'Registrasi berhasil! Masa trial gratis 30 hari Anda sudah aktif.', [
        'token' => $token,
        'user' => $userObj,
        'store' => [
            'id' => $storeId,
            'name' => $storeName,
            'subdomain' => $subdomain,
            'url' => "https://{$subdomain}.kedaimenu.pro",
        ],
        'subscription' => [
            'plan' => 'trial',
            'status' => 'trial',
            'end_date' => $trialEnd->format('Y-m-d H:i:s'),
            'grace_ends_at' => $graceEnd->format('Y-m-d H:i:s'),
        ],
    ]);
} catch (Exception $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    Response::json(500, 'error', 'Gagal mendaftar: ' . $e->getMessage());
}
