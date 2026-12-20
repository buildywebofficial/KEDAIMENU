<?php
// File: /backend/api/v1/billing/status.php

$user = AuthMiddleware::check();
$db = Database::getInstance();

$storeStmt = $db->prepare("SELECT id, name, subdomain, status, sync_mode FROM stores WHERE owner_id = :owner_id OR id = :store_id LIMIT 1");
$storeStmt->execute(['owner_id' => $user['id'], 'store_id' => $user['store_id'] ?? 0]);
$store = $storeStmt->fetch(PDO::FETCH_ASSOC);

if (!$store) {
    Response::json(404, 'error', 'Toko tidak ditemukan.');
}

$storeId = (int)$store['id'];

$subStmt = $db->prepare("SELECT * FROM subscriptions WHERE store_id = :sid ORDER BY id DESC LIMIT 1");
$subStmt->execute(['sid' => $storeId]);
$sub = $subStmt->fetch(PDO::FETCH_ASSOC);

$now = time();
$daysLeft = null;
$graceDaysLeft = null;
$reminderBanner = null;

if ($sub) {
    $endTs = strtotime($sub['end_date']);
    $daysLeft = (int)ceil(($endTs - $now) / 86400);
    if (!empty($sub['grace_ends_at'])) {
        $graceDaysLeft = (int)ceil((strtotime($sub['grace_ends_at']) - $now) / 86400);
    }

    if ($store['sync_mode'] === 'buildypos_linked') {
        $reminderBanner = null;
    } elseif ($sub['status'] === 'suspended') {
        $reminderBanner = 'Akun kedai sedang ditangguhkan (suspended). Upload bukti transfer untuk langsung mengaktifkan kembali sebelum data dihapus di H+30.';
    } elseif ($sub['status'] === 'grace' || ($daysLeft !== null && $daysLeft <= 0 && $sub['plan'] !== 'vip')) {
        $remGrace = max(0, $graceDaysLeft ?? 0);
        $reminderBanner = "Masa aktif habis! Anda berada di masa tenggang ({$remGrace} hari tersisa sebelum suspend otomatis). Segera transfer & upload bukti bayar.";
    } elseif ($sub['plan'] !== 'vip' && $daysLeft !== null && $daysLeft <= 7) {
        $reminderBanner = "Pengingat: Masa {$sub['plan']} Anda tersisa {$daysLeft} hari lagi (berakhir " . date('d M Y', $endTs) . '). Perpanjang sekarang agar layanan tidak terputus.';
    }
}

$bankDetails = $db->query("SELECT setting_value FROM billing_settings WHERE setting_key = 'bank_transfer_details' LIMIT 1")->fetchColumn();
if (!$bankDetails) {
    $bankDetails = "Bank BCA: 1802258695 (a/n Kiky Restu Noviansyah)\nBank Mandiri: 1430027780921 (a/n KIKY RESTU NOVIANSYA)\nGoPay: 083161337565 (a/n Kiky Restu Noviansyah)\nBCA Digital / BluBCA: 007133003207 (a/n Kiky Restu Noviansyah)";
}

$histStmt = $db->prepare("SELECT id, plan, billing_cycle, amount, proof_url, notes, status, reject_reason, created_at, reviewed_at FROM payment_submissions WHERE store_id = :sid ORDER BY id DESC LIMIT 20");
$histStmt->execute(['sid' => $storeId]);
$submissions = $histStmt->fetchAll(PDO::FETCH_ASSOC);

Response::json(200, 'success', 'Status billing berhasil dimuat.', [
    'store' => $store,
    'subscription' => $sub ? [
        'id' => (int)$sub['id'],
        'plan' => $sub['plan'],
        'status' => $sub['status'],
        'billing_cycle' => $sub['billing_cycle'],
        'start_date' => $sub['start_date'],
        'end_date' => $sub['end_date'],
        'grace_ends_at' => $sub['grace_ends_at'],
        'suspended_at' => $sub['suspended_at'],
        'days_left' => $daysLeft,
        'grace_days_left' => $graceDaysLeft,
    ] : null,
    'reminder_banner' => $reminderBanner,
    'bank_transfer_details' => $bankDetails,
    'plans' => [
        ['cycle' => 'monthly', 'name' => 'KedaiMenu Pro Bulanan', 'duration_days' => 30, 'amount' => 29000],
        ['cycle' => 'yearly', 'name' => 'KedaiMenu Pro Tahunan (Hemat 2 Bulan)', 'duration_days' => 365, 'amount' => 290000],
    ],
    'submissions' => $submissions,
]);
