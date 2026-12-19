<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../../../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../../core/Database.php'; 
require_once __DIR__ . '/../../../core/Response.php';

$user = AuthMiddleware::check();
$db = Database::getInstance();
$method = $_SERVER['REQUEST_METHOD'];

$stmt = $db->prepare("SELECT id, sync_mode FROM stores WHERE owner_id = :owner_id OR id = :store_id");
$stmt->execute(['owner_id' => $user['id'], 'store_id' => $user['store_id'] ?? 0]);
$store = $stmt->fetch();

if (!$store) {
    Response::json(404, 'error', 'Toko tidak ditemukan.');
    exit;
}
$storeId = $store['id'];

if ($method !== 'GET' && ($store['sync_mode'] ?? 'standalone') === 'buildypos_linked') {
    Response::json(403, 'error', 'Menu & harga dikelola otomatis dari BuildyPOS. Ubah di BuildyPOS lalu klik Sync.');
    exit;
}

if ($method === 'POST') {
    if ($user['role'] !== 'owner') {
        Response::json(403, 'error', 'Hanya owner yang dapat menambah item menu.');
        exit;
    }

    $itemId = $_POST['id'] ?? null;
    $name = $_POST['name'] ?? '';
    $price = $_POST['price'] ?? '';
    $description = $_POST['description'] ?? '';

    if (!$itemId) {
        // --- MODE CREATE ---
        $categoryId = $_POST['category_id'] ?? ''; 
        if (empty($name) || empty($categoryId) || empty($price)) {
            Response::json(400, 'error', 'Nama, kategori, dan harga wajib diisi.');
            exit;
        }

        $catStmt = $db->prepare("SELECT id FROM menu_categories WHERE id = :cat_id AND store_id = :store_id");
        $catStmt->execute(['cat_id' => $categoryId, 'store_id' => $storeId]);
        if (!$catStmt->fetch()) {
            Response::json(400, 'error', 'Kategori tidak valid atau bukan milik toko ini.');
            exit;
        }
    } else {
        // --- MODE UPDATE ---
        if (empty($name) || empty($price)) {
            Response::json(400, 'error', 'Nama dan harga wajib diisi.');
            exit;
        }

        $checkStmt = $db->prepare("SELECT id, image_url FROM menu_items WHERE id = :id AND store_id = :store_id");
        $checkStmt->execute(['id' => $itemId, 'store_id' => $storeId]);
        $existingItem = $checkStmt->fetch();
        if (!$existingItem) {
            Response::json(404, 'error', 'Item tidak ditemukan atau Anda tidak memiliki akses.');
            exit;
        }
    }

    $imageUrl = null;
    if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
        $file = $_FILES['image'];
        $allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
        $fileType = mime_content_type($file['tmp_name']);

        if (!in_array($fileType, $allowedTypes)) {
            Response::json(400, 'error', 'Format foto tidak diizinkan. Gunakan JPG, PNG, atau WEBP.');
            exit;
        }
        if ($file['size'] > 2 * 1024 * 1024) {
            Response::json(400, 'error', 'Ukuran foto maksimal 2MB.');
            exit;
        }

        $uploadDir = __DIR__ . '/../../../uploads/' . $storeId . '/menu/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }

        // Ekstensi DITENTUKAN dari tipe MIME tervalidasi, BUKAN dari nama file kiriman user.
        // Mencegah bypass upload .php berheader gambar (Remote Code Execution).
        $extMap = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
        $extension = $extMap[$fileType];
        $newFileName = 'item_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $extension;
        $destination = $uploadDir . $newFileName;

        if (move_uploaded_file($file['tmp_name'], $destination)) {
            // Gunakan skema host dinamis (HTTPS di prod)
            $protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https://' : 'http://';
            $host = $_SERVER['HTTP_HOST'];
            $imageUrl = $protocol . $host . '/uploads/' . $storeId . '/menu/' . $newFileName;
        } else {
            Response::json(500, 'error', 'Gagal menyimpan foto ke server.');
            exit;
        }
    }

    if (!$itemId) {
        // --- Eksekusi CREATE ---
        $insertStmt = $db->prepare("INSERT INTO menu_items (store_id, menu_category_id, name, description, price, image_url) VALUES (:store_id, :cat_id, :name, :desc, :price, :image_url)");
        $insertStmt->execute([
            'store_id' => $storeId,
            'cat_id' => $categoryId,
            'name' => $name,
            'desc' => $description,
            'price' => $price,
            'image_url' => $imageUrl
        ]);

        Response::json(201, 'success', 'Item menu berhasil ditambahkan.', [
            'id' => $db->lastInsertId(),
            'name' => $name,
            'image_url' => $imageUrl
        ]);
    } else {
        // --- Eksekusi UPDATE ---
        // Jika ada image_url baru, update juga field image_url
        if ($imageUrl) {
            $updateStmt = $db->prepare("UPDATE menu_items SET name = :name, price = :price, description = :desc, image_url = :image_url WHERE id = :id AND store_id = :store_id");
            $updateStmt->execute([
                'name' => $name,
                'price' => $price,
                'desc' => $description,
                'image_url' => $imageUrl,
                'id' => $itemId,
                'store_id' => $storeId
            ]);
        } else {
            $updateStmt = $db->prepare("UPDATE menu_items SET name = :name, price = :price, description = :desc WHERE id = :id AND store_id = :store_id");
            $updateStmt->execute([
                'name' => $name,
                'price' => $price,
                'desc' => $description,
                'id' => $itemId,
                'store_id' => $storeId
            ]);
        }

        Response::json(200, 'success', 'Item menu berhasil diperbarui.', [
            'id' => $itemId,
            'image_url' => $imageUrl ?: $existingItem['image_url']
        ]);
    }
    exit;
} 
elseif ($method === 'PUT') {
    $data = json_decode(file_get_contents("php://input"), true);
    
    $itemId = $data['id'] ?? null;
    $name = $data['name'] ?? '';
    $price = $data['price'] ?? '';
    $description = $data['description'] ?? '';

    if (empty($itemId) || empty($name) || empty($price)) {
        Response::json(400, 'error', 'ID Item, Nama, dan Harga wajib diisi.');
        exit;
    }

    $checkStmt = $db->prepare("SELECT id FROM menu_items WHERE id = :id AND store_id = :store_id");
    $checkStmt->execute(['id' => $itemId, 'store_id' => $storeId]);
    if (!$checkStmt->fetch()) {
        Response::json(404, 'error', 'Item tidak ditemukan atau Anda tidak memiliki akses.');
        exit;
    }

    $updateStmt = $db->prepare("UPDATE menu_items SET name = :name, price = :price, description = :desc WHERE id = :id AND store_id = :store_id");
    $updateStmt->execute([
        'name' => $name,
        'price' => $price,
        'desc' => $description,
        'id' => $itemId,
        'store_id' => $storeId
    ]);

    Response::json(200, 'success', 'Item menu berhasil diperbarui.');
    exit;
}
elseif ($method === 'DELETE') {
    $data = json_decode(file_get_contents("php://input"), true);
    $itemId = $data['id'] ?? null;

    if (empty($itemId)) {
        Response::json(400, 'error', 'ID Item wajib dikirim.');
        exit;
    }

    $deleteStmt = $db->prepare("DELETE FROM menu_items WHERE id = :id AND store_id = :store_id");
    $deleteStmt->execute(['id' => $itemId, 'store_id' => $storeId]);

    Response::json(200, 'success', 'Item menu berhasil dihapus.');
    exit;
}
elseif ($method === 'GET') {
    $stmt = $db->prepare("SELECT * FROM menu_items WHERE store_id = :store_id ORDER BY id DESC");
    $stmt->execute(['store_id' => $storeId]);
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

    Response::json(200, 'success', 'Berhasil mengambil daftar item menu.', $items);
    exit;
} else {
    Response::json(405, 'error', 'Method Not Allowed');
    exit;
}