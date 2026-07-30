<?php
// File: /backend/api/v1/auth/login.php

$data = json_decode(file_get_contents("php://input"), true);

if (empty($data['email']) || empty($data['password'])) {
    Response::json(400, 'error', 'Email dan password wajib diisi');
}

$db = Database::getInstance();

// Cari user berdasarkan email
$stmt = $db->prepare("SELECT * FROM users WHERE email = :email");
$stmt->execute(['email' => $data['email']]);
$user = $stmt->fetch();

// Verifikasi ketersediaan user dan kecocokan password
if (!$user || !password_verify($data['password'], $user['password_hash'])) {
    Response::json(401, 'error', 'Email atau password salah');
}

// Generate token JWT
$token = Auth::generateToken($user);

// Hilangkan field password_hash sebelum mengirim data user ke frontend
unset($user['password_hash']);

Response::json(200, 'success', 'Login berhasil', [
    'token' => $token,
    'user' => [
        'id' => $user['id'],
        'name' => $user['name'],
        'email' => $user['email'],
        'role' => $user['role'],
        'store_id' => $user['store_id']
    ]
]);
?>