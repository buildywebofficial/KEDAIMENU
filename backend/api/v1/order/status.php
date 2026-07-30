<?php
// File: /backend/api/v1/order/status.php

$db = Database::getInstance();
$data = json_decode(file_get_contents("php://input"), true);

$orderId = $data['order_id'] ?? null;
$storeId = $data['store_id'] ?? null;
$newStatus = $data['status'] ?? null;

// 1. Validasi input
if (!$orderId || !$storeId || !$newStatus) {
    Response::json(400, 'error', 'Data order_id, store_id, dan status wajib diisi.');
    exit();
}

// 2. Validasi apakah status yang dikirim sesuai dengan ENUM di database
$validStatuses = ['pending', 'processing', 'ready', 'completed', 'cancelled'];
if (!in_array($newStatus, $validStatuses)) {
    Response::json(400, 'error', 'Status tidak valid.');
    exit();
}

try {
    // 3. Cek apakah order ini benar-benar ada dan milik toko tersebut (keamanan data antar tenant)
    $checkStmt = $db->prepare("SELECT id, status FROM orders WHERE id = :order_id AND store_id = :store_id");
    $checkStmt->execute([
        'order_id' => $orderId,
        'store_id' => $storeId
    ]);
    $order = $checkStmt->fetch(PDO::FETCH_ASSOC);

    if (!$order) {
        Response::json(404, 'error', 'Pesanan tidak ditemukan atau Anda tidak memiliki akses ke pesanan ini.');
        exit();
    }

    // 4. Cegah query berulang jika statusnya sudah sama
    if ($order['status'] === $newStatus) {
        Response::json(200, 'success', 'Status pesanan sudah ' . $newStatus . '.');
        exit();
    }

    // 5. Lakukan pembaruan status
    $updateStmt = $db->prepare("UPDATE orders SET status = :status WHERE id = :order_id");
    $updateStmt->execute([
        'status' => $newStatus,
        'order_id' => $orderId
    ]);

    Response::json(200, 'success', 'Status pesanan berhasil diperbarui menjadi ' . $newStatus . '.');

} catch (Exception $e) {
    Response::json(500, 'error', 'Gagal memperbarui status: ' . $e->getMessage());
}
?>