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

// 2. Dapatkan store_id
$stmtStore = $db->prepare("SELECT id FROM stores WHERE owner_id = :owner_id");
$stmtStore->execute(['owner_id' => $user['id']]);
$store = $stmtStore->fetch();

if (!$store) {
    Response::json(404, 'error', 'Toko tidak ditemukan.');
}

$storeId = $store['id'];

// 3. Tangkap Payload JSON
$data = json_decode(file_get_contents("php://input"), true);
$addonGroupId = isset($data['id']) ? (int)$data['id'] : null;

// Validasi Kelengkapan
if (!$addonGroupId || empty($data['name']) || empty($data['options'])) {
    Response::json(400, 'error', 'Data tidak lengkap (ID Grup, Nama, dan Opsi wajib ada).');
}

$name = htmlspecialchars(strip_tags($data['name']));
$selection_type = in_array($data['selection_type'], ['single', 'multiple']) ? $data['selection_type'] : 'single';
$is_required = isset($data['is_required']) ? (int)$data['is_required'] : 0;
$options = $data['options'];
$linkedMenus = isset($data['linked_menus']) ? $data['linked_menus'] : [];

try {
    // 4. Pastikan grup ini benar-benar milik toko tersebut
    $stmtCheck = $db->prepare("SELECT id FROM addon_groups WHERE id = :id AND store_id = :store_id");
    $stmtCheck->execute(['id' => $addonGroupId, 'store_id' => $storeId]);
    if (!$stmtCheck->fetch()) {
        Response::json(403, 'error', 'Grup Add-on tidak ditemukan atau Anda tidak memiliki akses.');
    }

    // 5. MULAI TRANSAKSI
    $db->beginTransaction();

    // A. UPDATE Tabel Utama
    $queryGroup = "UPDATE addon_groups 
                   SET name = :name, selection_type = :selection_type, is_required = :is_required 
                   WHERE id = :id";
    $stmtGroup = $db->prepare($queryGroup);
    $stmtGroup->execute([
        ':name' => $name,
        ':selection_type' => $selection_type,
        ':is_required' => $is_required,
        ':id' => $addonGroupId
    ]);

    // B. SINKRONISASI OPSI (Tabel addons)
    $providedOptionIds = [];
    foreach ($options as $opt) {
        if (!empty($opt['id'])) {
            $providedOptionIds[] = (int)$opt['id'];
        }
    }

    // Hapus opsi lama yang tidak ada di payload (dibuang oleh owner)
    if (count($providedOptionIds) > 0) {
        $placeholders = implode(',', array_fill(0, count($providedOptionIds), '?'));
        $queryDeleteOpt = "DELETE FROM addons WHERE addon_group_id = ? AND id NOT IN ($placeholders)";
        $params = array_merge([$addonGroupId], $providedOptionIds);
        $stmtDeleteOpt = $db->prepare($queryDeleteOpt);
        $stmtDeleteOpt->execute($params);
    } else {
        $stmtDeleteOpt = $db->prepare("DELETE FROM addons WHERE addon_group_id = ?");
        $stmtDeleteOpt->execute([$addonGroupId]);
    }

    // Insert atau Update opsi
    $stmtInsertOpt = $db->prepare("INSERT INTO addons (addon_group_id, name, price) VALUES (:group_id, :name, :price)");
    $stmtUpdateOpt = $db->prepare("UPDATE addons SET name = :name, price = :price WHERE id = :id AND addon_group_id = :group_id");

    foreach ($options as $opt) {
        $optName = htmlspecialchars(strip_tags($opt['name']));
        $optPrice = isset($opt['price']) ? (float)$opt['price'] : 0.00;
        if (empty($optName)) continue;

        if (!empty($opt['id'])) {
            $stmtUpdateOpt->execute([
                ':name' => $optName,
                ':price' => $optPrice,
                ':id' => $opt['id'],
                ':group_id' => $addonGroupId
            ]);
        } else {
            $stmtInsertOpt->execute([
                ':group_id' => $addonGroupId,
                ':name' => $optName,
                ':price' => $optPrice
            ]);
        }
    }

    // C. SINKRONISASI RELASI MENU
    $stmtDeleteLinks = $db->prepare("DELETE FROM menu_item_addon_groups WHERE addon_group_id = :group_id");
    $stmtDeleteLinks->execute(['group_id' => $addonGroupId]);

    if (is_array($linkedMenus) && count($linkedMenus) > 0) {
        $stmtInsertLink = $db->prepare("INSERT INTO menu_item_addon_groups (menu_item_id, addon_group_id) VALUES (:menu_id, :group_id)");
        foreach ($linkedMenus as $menuId) {
            $stmtInsertLink->execute([
                ':menu_id' => (int)$menuId,
                ':group_id' => $addonGroupId
            ]);
        }
    }

    $db->commit();
    Response::json(200, 'success', 'Grup Add-on berhasil diperbarui.');

} catch(PDOException $e) {
    $db->rollBack();
    Response::json(500, 'error', 'Database error: ' . $e->getMessage());
}
?>