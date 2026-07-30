<?php
// File: /backend/api/v1/auth/register.php

// Ambil input JSON dari frontend
$data = json_decode(file_get_contents("php://input"), true);

// Validasi input kosong
if (empty($data['name']) || empty($data['email']) || empty($data['password'])) {
    Response::json(400, 'error', 'Nama, email, dan password wajib diisi');
}

$db = Database::getInstance();

// Cek apakah email sudah dipakai
$stmt = $db->prepare("SELECT id FROM users WHERE email = :email");
$stmt->execute(['email' => $data['email']]);
if ($stmt->fetch()) {
    Response::json(400, 'error', 'Email sudah terdaftar. Silakan gunakan email lain.');
}

// Hash password (menggunakan bcrypt bawaan PHP)
$passwordHash = password_hash($data['password'], PASSWORD_DEFAULT);

// Masukkan data ke database dengan role 'owner'
$stmt = $db->prepare("INSERT INTO users (name, email, password_hash, role) VALUES (:name, :email, :password_hash, 'owner')");
$stmt->execute([
    'name' => $data['name'],
    'email' => $data['email'],
    'password_hash' => $passwordHash
]);

Response::json(201, 'success', 'Registrasi berhasil! Silakan login.');
?>