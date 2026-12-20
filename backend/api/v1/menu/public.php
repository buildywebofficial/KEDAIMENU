<?php
// File: /backend/api/v1/menu/public.php

$db = Database::getInstance();

// 1. Tangkap parameter store_id atau subdomain dari URL
$storeId = $_GET['store_id'] ?? null;
$subdomain = $_GET['subdomain'] ?? null;

if (!$storeId && !$subdomain) {
    Response::json(400, 'error', 'ID Toko atau Subdomain tidak valid.');
}

// 2. Ambil profil toko berdasarkan store_id atau subdomain
if ($storeId) {
    $storeStmt = $db->prepare("SELECT id, name, slogan, theme_color, theme_template, menu_layout, font_preset, bg_image_url, bg_overlay_opacity, logo_url, status, sync_mode, order_online_enabled FROM stores WHERE id = :store_id");
    $storeStmt->execute(['store_id' => $storeId]);
} else {
    $storeStmt = $db->prepare("SELECT id, name, slogan, theme_color, theme_template, menu_layout, font_preset, bg_image_url, bg_overlay_opacity, logo_url, status, sync_mode, order_online_enabled FROM stores WHERE subdomain = :subdomain");
    $storeStmt->execute(['subdomain' => $subdomain]);
}
$storeProfile = $storeStmt->fetch(PDO::FETCH_ASSOC);

if (!$storeProfile) {
    Response::json(404, 'error', 'Toko tidak ditemukan atau sudah tutup.');
}

if (($storeProfile['status'] ?? 'active') === 'suspended' && ($storeProfile['sync_mode'] ?? 'standalone') === 'standalone') {
    Response::json(403, 'error', 'Menu kedai ini sedang dinonaktifkan sementara karena masa aktif telah berakhir.');
}

// Gunakan storeId dari hasil query agar query di bawahnya tetap berjalan normal
$storeId = $storeProfile['id'];

// 3. Ambil kategori
$catStmt = $db->prepare("SELECT id, name FROM menu_categories WHERE store_id = :store_id ORDER BY sort_order ASC, id DESC");
$catStmt->execute(['store_id' => $storeId]);
$categories = $catStmt->fetchAll(PDO::FETCH_ASSOC);

// 4. Ambil item (Hanya yang is_available = 1)
$itemStmt = $db->prepare("SELECT id, menu_category_id, name, description, price, image_url FROM menu_items WHERE store_id = :store_id AND is_available = 1 ORDER BY id DESC");
$itemStmt->execute(['store_id' => $storeId]);
$items = $itemStmt->fetchAll(PDO::FETCH_ASSOC);

// --- 5. LOGIKA BARU: AMBIL DATA ADD-ONS UNTUK TOKO INI ---
// Mengambil semua relasi menu, grup add-on, dan opsi add-on dalam 1 query yang efisien
$addonStmt = $db->prepare("
    SELECT 
        miag.menu_item_id, 
        ag.id AS addon_group_id, 
        ag.name AS group_name, 
        ag.selection_type, 
        ag.is_required, 
        a.id AS addon_id, 
        a.name AS addon_name, 
        a.price 
    FROM menu_item_addon_groups miag
    JOIN addon_groups ag ON miag.addon_group_id = ag.id
    LEFT JOIN addons a ON ag.id = a.addon_group_id
    WHERE ag.store_id = :store_id
");
$addonStmt->execute(['store_id' => $storeId]);
$addonRows = $addonStmt->fetchAll(PDO::FETCH_ASSOC);

// Kelompokkan addons berdasarkan menu_item_id
$addonsData = [];
foreach ($addonRows as $row) {
    $menuId = $row['menu_item_id'];
    $groupId = $row['addon_group_id'];
    
    if (!isset($addonsData[$menuId])) {
        $addonsData[$menuId] = [];
    }
    
    if (!isset($addonsData[$menuId][$groupId])) {
        $addonsData[$menuId][$groupId] = [
            'id' => $groupId,
            'name' => $row['group_name'],
            'selection_type' => $row['selection_type'],
            'is_required' => (int)$row['is_required'],
            'options' => []
        ];
    }
    
    // Masukkan opsi topping jika ada
    if ($row['addon_id']) {
        $addonsData[$menuId][$groupId]['options'][] = [
            'id' => $row['addon_id'],
            'name' => $row['addon_name'],
            'price' => (float)$row['price']
        ];
    }
}

// Ubah array asosiatif grup menjadi array biasa (indeks angka) agar format JSON dibaca sebagai array di React
foreach ($addonsData as $menuId => $groups) {
    $addonsData[$menuId] = array_values($groups);
}

// Sisipkan array addon_groups ke dalam masing-masing item
foreach ($items as &$item) {
    $itemId = $item['id'];
    $item['addon_groups'] = isset($addonsData[$itemId]) ? $addonsData[$itemId] : [];
}
unset($item); // Bersihkan referensi memori

// 6. Kelompokkan item ke dalam kategori (Sesuai kode aslimu)
$menuData = [];
foreach ($categories as $category) {
    $categoryItems = [];
    foreach ($items as $item) {
        if ((int)$item['menu_category_id'] === (int)$category['id']) {
            $categoryItems[] = $item;
        }
    }

    $menuData[] = [
        'id' => $category['id'],
        'name' => $category['name'],
        'items' => $categoryItems
    ];
}

// 7. Kirim respons
Response::json(200, 'success', 'Berhasil mengambil menu toko', [
    'store' => $storeProfile,
    'categories' => $menuData 
]);
?>