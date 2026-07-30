<?php
// File: /backend/api/v1/order/create.php

$db = Database::getInstance();
$data = json_decode(file_get_contents("php://input"), true);

$storeId = $data['store_id'] ?? null;
$customerName = $data['customer_name'] ?? 'Guest';
$customerPhone = $data['customer_phone'] ?? null;
$tableId = $data['table_id'] ?? null;
$paymentMethod = $data['payment_method'] ?? 'COD';
$items = $data['items'] ?? []; // Array berisi [{menu_item_id, qty}]

if (!$storeId || empty($items)) {
    Response::json(400, 'error', 'Data pesanan tidak lengkap.');
}

// 1. Cek apakah toko mengaktifkan fitur order online
$storeStmt = $db->prepare("SELECT order_online_enabled FROM stores WHERE id = :store_id");
$storeStmt->execute(['store_id' => $storeId]);
$store = $storeStmt->fetch(PDO::FETCH_ASSOC);

if (!$store || !$store['order_online_enabled']) {
    Response::json(403, 'error', 'Maaf, fitur order online sedang dinonaktifkan oleh toko ini.');
}

try {
    $db->beginTransaction();

    $totalPrice = 0;
    $validatedItems = [];

    // 2. Validasi item dan ambil snapshot harga dari database asli
    foreach ($items as $item) {
        $itemId = $item['menu_item_id'];
        $qty = (int)($item['qty'] ?? $item['quantity'] ?? 1);

        if ($qty <= 0) continue;

        $itemStmt = $db->prepare("SELECT name, price FROM menu_items WHERE id = :id AND store_id = :store_id");
        $itemStmt->execute(['id' => $itemId, 'store_id' => $storeId]);
        $menuItem = $itemStmt->fetch(PDO::FETCH_ASSOC);

        if (!$menuItem) {
            throw new Exception("Menu dengan ID {$itemId} tidak valid.");
        }

        $price = $menuItem['price'];
        $itemName = $menuItem['name'];
        $totalPrice += ($price * $qty);

        $validatedItems[] = [
            'menu_item_id' => $itemId,
            'item_name_snapshot' => $itemName,
            'qty' => $qty,
            'price_at_order' => $price
        ];
    }

    if (empty($validatedItems)) {
        throw new Exception("Tidak ada item valid yang dipilih.");
    }

    // 3. Insert ke tabel orders (menggunakan kolom asli: total, table_id, customer_phone)
    $orderStmt = $db->prepare("INSERT INTO orders (store_id, table_id, customer_name, customer_phone, total, status, payment_method) VALUES (:store_id, :table_id, :customer_name, :customer_phone, :total, 'pending', :payment_method)");
    $orderStmt->execute([
        'store_id' => $storeId,
        'table_id' => $tableId,
        'customer_name' => $customerName,
        'customer_phone' => $customerPhone,
        'total' => $totalPrice,
        'payment_method' => $paymentMethod
    ]);

    $orderId = $db->lastInsertId();

    // 4. Insert ke tabel order_items (menggunakan kolom asli: item_name_snapshot, qty)
    $itemInsertStmt = $db->prepare("INSERT INTO order_items (order_id, menu_item_id, item_name_snapshot, price_at_order, qty) VALUES (:order_id, :menu_item_id, :item_name_snapshot, :price_at_order, :qty)");
    
    foreach ($validatedItems as $vItem) {
        $itemInsertStmt->execute([
            'order_id' => $orderId,
            'menu_item_id' => $vItem['menu_item_id'],
            'item_name_snapshot' => $vItem['item_name_snapshot'],
            'price_at_order' => $vItem['price_at_order'],
            'qty' => $vItem['qty']
        ]);
    }

    $db->commit();

    Response::json(201, 'success', 'Pesanan berhasil dibuat.', [
        'order_id' => $orderId,
        'total' => $totalPrice
    ]);

} catch (Exception $e) {
    $db->rollBack();
    Response::json(500, 'error', $e->getMessage());
}
?>