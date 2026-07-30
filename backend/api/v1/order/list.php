<?php
// File: /backend/api/v1/order/list.php

$db = Database::getInstance();
$storeId = $_GET['store_id'] ?? null;

if (!$storeId) {
    Response::json(400, 'error', 'ID Toko (store_id) wajib disertakan.');
}

try {
    // 1. Ambil semua pesanan untuk toko ini (diurutkan dari yang terbaru)
    $orderStmt = $db->prepare("SELECT id, table_id, customer_name, customer_phone, total, status, payment_method, created_at FROM orders WHERE store_id = :store_id ORDER BY created_at DESC");
    $orderStmt->execute(['store_id' => $storeId]);
    $orders = $orderStmt->fetchAll(PDO::FETCH_ASSOC);

    if (empty($orders)) {
        Response::json(200, 'success', 'Belum ada pesanan.', []);
        exit(); // Hentikan eksekusi jika kosong agar tidak error di bawah
    }

    // 2. Ambil ID dari semua pesanan untuk mencari detail itemnya
    $orderIds = array_column($orders, 'id');
    
    // Membuat placeholder (?,?,?) sesuai jumlah order_id
    $placeholders = implode(',', array_fill(0, count($orderIds), '?'));

    // 3. Ambil detail item hanya untuk pesanan-pesanan tersebut
    $itemStmt = $db->prepare("SELECT order_id, menu_item_id, item_name_snapshot, price_at_order, qty FROM order_items WHERE order_id IN ($placeholders)");
    $itemStmt->execute($orderIds);
    $items = $itemStmt->fetchAll(PDO::FETCH_ASSOC);

    // 4. Kelompokkan item ke dalam masing-masing pesanannya
    $ordersWithItems = array_map(function($order) use ($items) {
        $order['items'] = array_filter($items, function($item) use ($order) {
            return $item['order_id'] == $order['id'];
        });
        // Reset index array items setelah di-filter
        $order['items'] = array_values($order['items']);
        return $order;
    }, $orders);

    Response::json(200, 'success', 'Berhasil mengambil daftar pesanan.', $ordersWithItems);

} catch (Exception $e) {
    Response::json(500, 'error', 'Gagal mengambil data pesanan: ' . $e->getMessage());
}
?>