<?php
// File: /backend/api/v1/store/update.php

// 1. Validasi Keamanan (CORS diurus oleh index.php)
$user = AuthMiddleware::check();

if ($user['role'] !== 'owner') {
    Response::json(403, 'error', 'Akses ditolak. Hanya owner yang diizinkan.');
}

$db = Database::getInstance();

// 2. Ambil data JSON yang dikirim dari frontend
$data = json_decode(file_get_contents("php://input"));

if (!isset($data->store_id) || empty($data->store_id)) {
    Response::json(400, 'error', 'ID Toko (store_id) wajib disertakan.');
}

// 3. Bersihkan data (Hanya mengambil kolom yang benar-benar ada di tabel stores)
$store_id = (int)$data->store_id;
$name = isset($data->name) ? htmlspecialchars(strip_tags($data->name)) : null;
$slogan = isset($data->slogan) ? htmlspecialchars(strip_tags($data->slogan)) : null;
$theme_color = isset($data->theme_color) ? htmlspecialchars(strip_tags($data->theme_color)) : null;
$order_online_enabled = isset($data->order_online_enabled) ? (int)$data->order_online_enabled : 0;

try {
    // 4. Verifikasi kepemilikan toko
    $stmtCheck = $db->prepare("SELECT id FROM stores WHERE id = :id AND owner_id = :owner_id");
    $stmtCheck->execute(['id' => $store_id, 'owner_id' => $user['id']]);
    if (!$stmtCheck->fetch()) {
        Response::json(403, 'error', 'Toko tidak valid atau Anda tidak memiliki akses ke toko ini.');
    }

    // 5. Query update (Persis mengikuti skema tabelmu)
    $query = "UPDATE stores SET 
                name = COALESCE(:name, name), 
                slogan = COALESCE(:slogan, slogan),
                theme_color = COALESCE(:theme_color, theme_color),
                order_online_enabled = :order_online_enabled
              WHERE id = :store_id";
    
    $stmt = $db->prepare($query);

    // 6. Eksekusi query
    $stmt->execute([
        ':name' => $name,
        ':slogan' => $slogan,
        ':theme_color' => $theme_color,
        ':order_online_enabled' => $order_online_enabled,
        ':store_id' => $store_id
    ]);

    // 7. Kembalikan respons sukses
    Response::json(200, 'success', 'Pengaturan toko berhasil diperbarui.');

} catch(PDOException $e) {
    Response::json(500, 'error', 'Database error: ' . $e->getMessage());
}
?>