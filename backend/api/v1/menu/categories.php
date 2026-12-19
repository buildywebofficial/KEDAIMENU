<?php
// File: /backend/api/v1/menu/categories.php

// 1. Pastikan user sudah login
$user = AuthMiddleware::check();
$db = Database::getInstance();
$method = $_SERVER['REQUEST_METHOD'];

// 2. Cari store_id milik user ini
$stmt = $db->prepare("SELECT id, sync_mode FROM stores WHERE owner_id = :owner_id OR id = :store_id");
$stmt->execute(['owner_id' => $user['id'], 'store_id' => $user['store_id'] ?? 0]);
$store = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$store) {
    Response::json(404, 'error', 'Toko tidak ditemukan. Silakan buat toko terlebih dahulu.');
}
$storeId = $store['id'];

if ($method !== 'GET' && ($store['sync_mode'] ?? 'standalone') === 'buildypos_linked') {
    Response::json(403, 'error', 'Kategori & menu dikelola otomatis dari BuildyPOS. Ubah di BuildyPOS lalu klik Sync.');
}

// ==========================================
// HANDLE POST: CREATE KATEGORI
// ==========================================
if ($method === 'POST') {
    if ($user['role'] !== 'owner') {
        Response::json(403, 'error', 'Hanya owner yang dapat menambah kategori.');
    }

    $data = json_decode(file_get_contents("php://input"), true);
    
    if (empty($data['name'])) {
        Response::json(400, 'error', 'Nama kategori wajib diisi.');
    }

    // Default sort_order ke 0 jika tidak diisi
    $sortOrder = isset($data['sort_order']) ? (int)$data['sort_order'] : 0;

    $insertStmt = $db->prepare("INSERT INTO menu_categories (store_id, name, sort_order) VALUES (:store_id, :name, :sort_order)");
    $insertStmt->execute([
        'store_id' => $storeId,
        'name' => $data['name'],
        'sort_order' => $sortOrder
    ]);

    Response::json(201, 'success', 'Kategori berhasil ditambahkan.', [
        'id' => $db->lastInsertId(),
        'name' => $data['name'],
        'sort_order' => $sortOrder
    ]);
} 
// ==========================================
// HANDLE GET: LIST KATEGORI BESERTA ITEMS
// ==========================================
elseif ($method === 'GET') {
    // 1. Ambil data kategori
    $stmt = $db->prepare("SELECT id, name, sort_order FROM menu_categories WHERE store_id = :store_id ORDER BY sort_order ASC, id DESC");
    $stmt->execute(['store_id' => $storeId]);
    $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 2. Jika ada kategori, ambil item-item di dalamnya
    if (!empty($categories)) {
        // Ekstrak semua ID kategori menjadi array [1, 2, 3]
        $categoryIds = array_column($categories, 'id');
        
        // Buat tanda tanya (?) sebanyak jumlah kategori untuk query IN (?,?,?)
        $placeholders = implode(',', array_fill(0, count($categoryIds), '?'));
        
        // Ambil semua item yang category_id-nya ada di daftar ID kategori tadi
        $stmtItems = $db->prepare("SELECT * FROM menu_items WHERE menu_category_id IN ($placeholders) ORDER BY id DESC");
        $stmtItems->execute($categoryIds);
        $allItems = $stmtItems->fetchAll(PDO::FETCH_ASSOC);

        // 3. Masukkan setiap item ke "kamar" kategorinya masing-masing
        foreach ($categories as &$category) {
            $category['items'] = []; // Siapkan array kosong untuk menampung item
            foreach ($allItems as $item) {
                if ((int)$item['menu_category_id'] === (int)$category['id']) {
                    $category['items'][] = $item;
                }
            }
        }
    }

    Response::json(200, 'success', 'Berhasil mengambil daftar kategori beserta item.', $categories);
} 
// ==========================================
// HANDLE PUT: EDIT KATEGORI
// ==========================================
elseif ($method === 'PUT') {
    if ($user['role'] !== 'owner') {
        Response::json(403, 'error', 'Hanya owner yang dapat mengubah kategori.');
    }

    $data = json_decode(file_get_contents("php://input"), true);
    
    if (empty($data['id']) || empty($data['name'])) {
        Response::json(400, 'error', 'ID dan Nama kategori wajib diisi.');
    }

    // Pastikan kategori yang diedit adalah milik toko ini
    $updateStmt = $db->prepare("UPDATE menu_categories SET name = :name WHERE id = :id AND store_id = :store_id");
    $success = $updateStmt->execute([
        'name' => $data['name'],
        'id' => $data['id'],
        'store_id' => $storeId
    ]);

    if ($success) {
        Response::json(200, 'success', 'Kategori berhasil diperbarui.');
    } else {
        Response::json(500, 'error', 'Gagal memperbarui kategori.');
    }
}
// ==========================================
// HANDLE DELETE: HAPUS KATEGORI
// ==========================================
elseif ($method === 'DELETE') {
    if ($user['role'] !== 'owner') {
        Response::json(403, 'error', 'Hanya owner yang dapat menghapus kategori.');
    }

    $data = json_decode(file_get_contents("php://input"), true);
    
    if (empty($data['id'])) {
        Response::json(400, 'error', 'ID kategori wajib disertakan.');
    }

    // Hapus kategori dengan memastikan itu milik toko ini
    $deleteStmt = $db->prepare("DELETE FROM menu_categories WHERE id = :id AND store_id = :store_id");
    $success = $deleteStmt->execute([
        'id' => $data['id'],
        'store_id' => $storeId
    ]);

    if ($success) {
        Response::json(200, 'success', 'Kategori berhasil dihapus.');
    } else {
        Response::json(500, 'error', 'Gagal menghapus kategori.');
    }
}
// Method selain GET, POST, PUT, DELETE ditolak
else {
    Response::json(405, 'error', 'Method Not Allowed');
}
?>