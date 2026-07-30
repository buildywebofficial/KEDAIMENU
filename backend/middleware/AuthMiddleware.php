<?php
// File: /backend/middleware/AuthMiddleware.php

// PANGGIL CLASS PENDUKUNG DI SINI
// Pastikan folder 'core' sesuai dengan letak file Auth.php dan Response.php milikmu
require_once __DIR__ . '/../core/Response.php'; 
require_once __DIR__ . '/../core/Auth.php'; 

class AuthMiddleware {
    public static function check() {
        // Mengambil header Authorization dari berbagai jenis server (Apache/Nginx)
        $authHeader = null;
        if (isset($_SERVER['Authorization'])) {
            $authHeader = trim($_SERVER["Authorization"]);
        } else if (isset($_SERVER['HTTP_AUTHORIZATION'])) { 
            $authHeader = trim($_SERVER["HTTP_AUTHORIZATION"]);
        } elseif (function_exists('apache_request_headers')) {
            $requestHeaders = apache_request_headers();
            if (isset($requestHeaders['Authorization'])) {
                $authHeader = trim($requestHeaders['Authorization']);
            }
        }

        // Cek apakah header ada dan formatnya "Bearer <token>"
        if (!$authHeader || !preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
            Response::json(401, 'error', 'Unauthorized: Token is missing or invalid format');
        }

        $token = $matches[1];
        
        // Verifikasi token menggunakan class Auth
        $user = Auth::verifyToken($token);

        if (!$user) {
            Response::json(401, 'error', 'Unauthorized: Token is invalid or expired');
        }

        // Kembalikan data user agar bisa dipakai oleh Controller selanjutnya
        return $user;
    }
}
?>