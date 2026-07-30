<?php
// File: /backend/middleware/TenantScopeMiddleware.php

class TenantScopeMiddleware {
    public static function resolve() {
        // Kita tangkap informasi subdomain dari header khusus yang akan dikirim Frontend
        // Atau fallback ke Origin header jika memungkinkan
        $subdomain = null;
        
        $headers = apache_request_headers();
        if (isset($headers['X-Store-Subdomain'])) {
            $subdomain = trim($headers['X-Store-Subdomain']);
        }

        // Kalau tidak ada subdomain yang dikirim, tolak request-nya
        if (!$subdomain) {
            Response::json(400, 'error', 'Missing X-Store-Subdomain header');
        }

        // Pengecualian untuk subdomain sistem yang di-blacklist di blueprint
        $reserved = ['www', 'api', 'app', 'admin'];
        if (in_array($subdomain, $reserved)) {
            Response::json(400, 'error', 'Invalid store subdomain');
        }

        // Cari toko di database berdasarkan subdomain
        $db = Database::getInstance();
        $stmt = $db->prepare("SELECT id, name, status FROM stores WHERE subdomain = :subdomain LIMIT 1");
        $stmt->execute(['subdomain' => $subdomain]);
        $store = $stmt->fetch();

        // Kalau tokonya tidak ada
        if (!$store) {
            Response::json(404, 'error', 'Store not found');
        }

        // Kalau tokonya sedang di-suspend oleh Super Admin
        if ($store['status'] === 'suspended') {
            Response::json(403, 'error', 'This store is temporarily suspended');
        }

        // Kembalikan data toko (terutama ID-nya) agar bisa dipakai controller
        return $store;
    }
}
?>