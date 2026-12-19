<?php
// File: /backend/api/v1/order/create.php

$db = Database::getInstance();
$data = json_decode(file_get_contents("php://input"), true);

$storeId = $data['store_id'] ?? null;
$customerName = $data['customer_name'] ?? 'Guest';
$customerPhone = $data['customer_phone'] ?? null;
$tableId = $data['table_id'] ?? null;
$paymentMethod = $data['payment_method'] ?? 'COD';
$orderType = $data['order_type'] ?? ($tableId ? 'dine_in' : 'takeaway');
$notes = $data['notes'] ?? null;
$items = $data['items'] ?? []; // Array berisi [{menu_item_id, qty}]

if (!$storeId || empty($items)) {
    Response::json(400, 'error', 'Data pesanan tidak lengkap.');
}

// 1. Cek apakah toko mengaktifkan fitur order online + sync_mode
$storeStmt = $db->prepare("SELECT order_online_enabled, sync_mode, buildypos_tenant_domain, buildypos_sync_secret FROM stores WHERE id = :store_id");
$storeStmt->execute(['store_id' => $storeId]);
$store = $storeStmt->fetch(PDO::FETCH_ASSOC);

if (!$store || !$store['order_online_enabled']) {
    Response::json(403, 'error', 'Maaf, fitur order online sedang dinonaktifkan oleh toko ini.');
}

$isLinked = (($store['sync_mode'] ?? 'standalone') === 'buildypos_linked') && !empty($store['buildypos_tenant_domain']);

try {
    $db->beginTransaction();

    $totalPrice = 0;
    $validatedItems = [];
    $forwardItems = [];

    // 2. Validasi item dan ambil snapshot harga dari database asli
    foreach ($items as $item) {
        $itemId = $item['menu_item_id'];
        $qty = (int)($item['qty'] ?? $item['quantity'] ?? 1);

        if ($qty <= 0) continue;

        $itemStmt = $db->prepare("SELECT name, price, is_available, external_product_id FROM menu_items WHERE id = :id AND store_id = :store_id");
        $itemStmt->execute(['id' => $itemId, 'store_id' => $storeId]);
        $menuItem = $itemStmt->fetch(PDO::FETCH_ASSOC);

        if (!$menuItem) {
            throw new Exception("Menu dengan ID {$itemId} tidak valid.");
        }
        if ((int)$menuItem['is_available'] === 0) {
            throw new Exception("Maaf, stok menu {$menuItem['name']} sedang habis.");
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

        if ($isLinked && !empty($menuItem['external_product_id'])) {
            $forwardItems[] = [
                'product_id' => (int)$menuItem['external_product_id'],
                'quantity' => $qty,
                'notes' => $item['notes'] ?? null,
            ];
        }
    }

    if (empty($validatedItems)) {
        throw new Exception("Tidak ada item valid yang dipilih.");
    }

    // 3. Insert ke tabel orders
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

    // 4. Insert ke tabel order_items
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

    // 5. Jika mode buildypos_linked, forward order 1-arah ke BuildyPOS POST /menu/order
    $buildyposOrderCode = null;
    if ($isLinked && !empty($forwardItems)) {
        $internalBase = rtrim(getenv('BUILDYPOS_INTERNAL_URL') ?: 'http://172.17.0.1:8890', '/');
        $payload = json_encode([
            'customer_name' => $customerName,
            'customer_phone' => $customerPhone,
            'order_type' => in_array($orderType, ['dine_in', 'takeaway'], true) ? $orderType : 'takeaway',
            'table_id' => null,
            'notes' => trim("[KEDAIMENU #{$orderId}] " . (string)$notes),
            'items' => $forwardItems,
        ]);

        $ch = curl_init($internalBase . '/menu/order');
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $payload,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 12,
            CURLOPT_HTTPHEADER => [
                'Host: ' . $store['buildypos_tenant_domain'],
                'Content-Type: application/json',
                'Accept: application/json',
                'X-BuildyPOS-Secret: ' . ($store['buildypos_sync_secret'] ?? ''),
                'X-Forwarded-Proto: https',
            ],
        ]);
        $respBody = curl_exec($ch);
        $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlErr = curl_error($ch);
        curl_close($ch);

        if ($curlErr || $httpCode < 200 || $httpCode >= 300) {
            $errJson = json_decode((string)$respBody, true);
            $errMsg = $errJson['message'] ?? "Gagal meneruskan pesanan ke kasir BuildyPOS (HTTP {$httpCode}).";
            throw new Exception($errMsg);
        }

        $respJson = json_decode((string)$respBody, true);
        $buildyposOrderCode = $respJson['order_code'] ?? null;
        if ($buildyposOrderCode) {
            $db->prepare("UPDATE orders SET external_order_code = :code WHERE id = :id")
               ->execute(['code' => $buildyposOrderCode, 'id' => $orderId]);
        }
    }

    $db->commit();

    Response::json(201, 'success', 'Pesanan berhasil dibuat.', [
        'order_id' => $orderId,
        'total' => $totalPrice,
        'forwarded_to_buildypos' => $isLinked,
        'buildypos_order_code' => $buildyposOrderCode,
    ]);

} catch (Exception $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    Response::json(422, 'error', $e->getMessage());
}
