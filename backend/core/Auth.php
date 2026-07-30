<?php

require_once __DIR__ . '/../vendor/autoload.php';

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class Auth {
    // JWT Secret dari .env
    private static $secret_key = null;
    private static $algorithm = 'HS256';

    private static function getSecretKey() {
        if (self::$secret_key === null) {
            self::$secret_key = getenv('JWT_SECRET') ?: ($_ENV['JWT_SECRET'] ?? 'rahasia_dapur_kedaimenu_super_aman_2026');
        }
        return self::$secret_key;
    }

    // Membuat token saat owner/staff login
    public static function generateToken($user) {
        $issuedAt = time();
        $expirationTime = $issuedAt + (60 * 60 * 24); // Token berlaku 24 jam untuk MVP
        
        $payload = [
            'iat' => $issuedAt,
            'exp' => $expirationTime,
            'data' => [
                'id' => $user['id'],
                'role' => $user['role'],
                'store_id' => $user['store_id'] ?? null // Khusus staff, owner tidak butuh ini di awal
            ]
        ];

        return JWT::encode($payload, self::getSecretKey(), self::$algorithm);
    }

    // Membaca dan memvalidasi token dari header request
    public static function verifyToken($token) {
        try {
            $decoded = JWT::decode($token, new Key(self::getSecretKey(), self::$algorithm));
            return (array) $decoded->data;
        } catch (Exception $e) {
            // Jika token kadaluarsa atau tidak valid
            return false;
        }
    }
}
?>