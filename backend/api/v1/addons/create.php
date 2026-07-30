<?php
// Letakkan ini paling atas!
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Handle preflight request dari React (CORS)
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

// --- TAMBAHKAN BAGIAN INI ---
// Pastikan path (jalur) ini sesuai dengan struktur folder backend-mu
require_once __DIR__ . '/../../../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../../core/Database.php'; // Atau config/database.php, sesuaikan letaknya
require_once __DIR__ . '/../../../core/Response.php'; // Sesuaikan letak class Response
// ----------------------------

$user = AuthMiddleware::check();
if ($user['role'] !== 'owner') {
    Response::json(403, 'error', 'Akses ditolak.');
}

$db = Database::getInstance();

// 2. Dapatkan store_id milik owner
$stmtStore = $db->prepare("SELECT id FROM stores WHERE owner_id = :owner_id");
$stmtStore->execute(['owner_id' => $user['id']]);
$store = $stmtStore->fetch();

if (!$store) {
    Response::json(404, 'error', 'Toko tidak ditemukan. Anda harus membuat toko terlebih dahulu.');
}

$storeId = $store['id'];

// 3. Tangkap Payload JSON
$data = json_decode(file_get_contents("php://input"), true);

// Validasi Input Dasar
if (empty($data['name']) || empty($data['options'])) {
    Response::json(400, 'error', 'Nama grup dan minimal 1 pilihan wajib diisi.');
}

$name = htmlspecialchars(strip_tags($data['name']));
$selection_type = in_array($data['selection_type'], ['single', 'multiple']) ? $data['selection_type'] : 'single';
$is_required = isset($data['is_required']) ? (int)$data['is_required'] : 0;
$options = $data['options'];
$linkedMenus = isset($data['linked_menus']) ? $data['linked_menus'] : [];

// 4. MULAI TRANSAKSI DATABASE
try {
    $db->beginTransaction();

    // A. Simpan ke tabel addon_groups
    $queryGroup = "INSERT INTO addon_groups (store_id, name, selection_type, is_required) VALUES (:store_id, :name, :selection_type, :is_required)";
    $stmtGroup = $db->prepare($queryGroup);
    $stmtGroup->execute([
        ':store_id' => $storeId,
        ':name' => $name,
        ':selection_type' => $selection_type,
        ':is_required' => $is_required
    ]);
    
    $addonGroupId = $db->lastInsertId();

    // B. Simpan daftar opsi ke tabel addons
    if (is_array($options) && count($options) > 0) {
        $queryOption = "INSERT INTO addons (addon_group_id, name, price) VALUES (:group_id, :name, :price)";
        $stmtOption = $db->prepare($queryOption);
        
        foreach ($options as $opt) {
            $optName = htmlspecialchars(strip_tags($opt['name']));
            $optPrice = isset($opt['price']) ? (float)$opt['price'] : 0.00;
            
            if (empty($optName)) continue; 

            $stmtOption->execute([
                ':group_id' => $addonGroupId,
                ':name' => $optName,
                ':price' => $optPrice
            ]);
        }
    }

    // C. Hubungkan grup ini ke menu-menu (menu_item_addon_groups)
    if (is_array($linkedMenus) && count($linkedMenus) > 0) {
        $queryLink = "INSERT INTO menu_item_addon_groups (menu_item_id, addon_group_id) VALUES (:menu_id, :group_id)";
        $stmtLink = $db->prepare($queryLink);
        
        foreach ($linkedMenus as $menuId) {
            $stmtLink->execute([
                ':menu_id' => (int)$menuId,
                ':group_id' => $addonGroupId
            ]);
        }
    }

    $db->commit();

    Response::json(201, 'success', 'Grup Add-on berhasil disimpan.', [
        'addon_group_id' => $addonGroupId
    ]);

} catch(PDOException $e) {
    $db->rollBack();
    Response::json(500, 'error', 'Gagal menyimpan data ke database: ' . $e->getMessage());
}
?>