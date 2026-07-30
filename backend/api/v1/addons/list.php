<?php
// 1. Paksa PHP menampilkan semua error
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 2. Tentukan jalur absolut
$middlewarePath = __DIR__ . '/../../../middleware/AuthMiddleware.php';
$dbPath = __DIR__ . '/../../../core/Database.php';
$responsePath = __DIR__ . '/../../../core/Response.php'; // Sesuaikan jika ini ada di folder /utils/

// 3. DEBUG: Cek keberadaan berkas fisik satu per satu
if (!file_exists($middlewarePath)) {
    die("DEBUG ERROR: Berkas AuthMiddleware TIDAK DITEMUKAN di rute: " . realpath(dirname($middlewarePath)) . " -> " . $middlewarePath);
}
if (!file_exists($dbPath)) {
    die("DEBUG ERROR: Berkas Database TIDAK DITEMUKAN di rute: " . realpath(dirname($dbPath)) . " -> " . $dbPath);
}
if (!file_exists($responsePath)) {
    die("DEBUG ERROR: Berkas Response TIDAK DITEMUKAN di rute: " . realpath(dirname($responsePath)) . " -> " . $responsePath);
}

// Jika lolos pengecekan, baru muat berkasnya
require_once $middlewarePath;
require_once $dbPath;
require_once $responsePath;

// --- LOGIKA UTAMA ---
$user = AuthMiddleware::check();
// ... (Lanjutkan kodemu yang ada di bawahnya) ...
if ($user['role'] !== 'owner') {
    Response::json(403, 'error', 'Akses ditolak.');
}

$db = Database::getInstance();

$stmtStore = $db->prepare("SELECT id FROM stores WHERE owner_id = :owner_id");
$stmtStore->execute(['owner_id' => $user['id']]);
$store = $stmtStore->fetch();

if (!$store) {
    Response::json(404, 'error', 'Toko tidak ditemukan.');
}

$storeId = $store['id'];

try {
    // 1. Ambil semua Grup
    $queryGroups = "SELECT id, name, selection_type, is_required FROM addon_groups WHERE store_id = :store_id ORDER BY id DESC";
    $stmtGroups = $db->prepare($queryGroups);
    $stmtGroups->execute(['store_id' => $storeId]);
    $groups = $stmtGroups->fetchAll(PDO::FETCH_ASSOC);

    $formattedData = [];

    // 2. Loop setiap grup untuk mengambil Opsi dan Relasi Menu
    foreach ($groups as $group) {
        $groupId = $group['id'];

        $stmtOptions = $db->prepare("SELECT id, name, price FROM addons WHERE addon_group_id = :group_id");
        $stmtOptions->execute(['group_id' => $groupId]);
        $options = $stmtOptions->fetchAll(PDO::FETCH_ASSOC);

        $stmtLinks = $db->prepare("SELECT menu_item_id FROM menu_item_addon_groups WHERE addon_group_id = :group_id");
        $stmtLinks->execute(['group_id' => $groupId]);
        
        $linkedMenus = [];
        while ($row = $stmtLinks->fetch(PDO::FETCH_ASSOC)) {
            $linkedMenus[] = (int)$row['menu_item_id'];
        }

        $formattedData[] = [
            "id" => (int)$group['id'],
            "name" => $group['name'],
            "selection_type" => $group['selection_type'],
            "is_required" => (int)$group['is_required'],
            "addons" => $options,
            "linked_menus" => $linkedMenus
        ];
    }

    // Response menggunakan helper JSON dengan payload data
    Response::json(200, 'success', 'Data addons berhasil dimuat.', $formattedData);

} catch(PDOException $e) {
    Response::json(500, 'error', 'Database error: ' . $e->getMessage());
}
?>