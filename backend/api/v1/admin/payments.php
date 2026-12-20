<?php
// File: /backend/api/v1/admin/payments.php

$user = AuthMiddleware::check();
if ($user['role'] !== 'superadmin') {
    Response::json(403, 'error', 'Khusus Superadmin KedaiMenu.');
}

$db = Database::getInstance();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $subs = $db->query("
        SELECT ps.*, s.name AS store_name, s.subdomain, s.status AS store_status,
               u.name AS user_name, u.email AS user_email
          FROM payment_submissions ps
          JOIN stores s ON s.id = ps.store_id
          JOIN users u ON u.id = ps.user_id
         ORDER BY FIELD(ps.status, 'pending', 'approved', 'rejected'), ps.id DESC
         LIMIT 100
    ")->fetchAll(PDO::FETCH_ASSOC);

    $stores = $db->query("
        SELECT s.id, s.name, s.subdomain, s.status AS store_status, s.sync_mode,
               sub.plan, sub.status AS sub_status, sub.end_date, sub.grace_ends_at, sub.suspended_at
          FROM stores s
          LEFT JOIN subscriptions sub ON sub.id = (
              SELECT id FROM subscriptions WHERE store_id = s.id ORDER BY id DESC LIMIT 1
          )
         ORDER BY s.id DESC
    ")->fetchAll(PDO::FETCH_ASSOC);

    Response::json(200, 'success', 'Data pembayaran & langganan dimuat.', [
        'submissions' => $subs,
        'stores' => $stores,
    ]);
}

if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true) ?: [];
    $submissionId = (int)($data['submission_id'] ?? 0);
    $action = (string)($data['action'] ?? '');
    $rejectReason = trim((string)($data['reject_reason'] ?? 'Bukti transfer tidak valid'));

    if ($submissionId <= 0 || !in_array($action, ['approve', 'reject'], true)) {
        Response::json(400, 'error', 'submission_id dan action (approve|reject) wajib diisi.');
    }

    try {
        $db->beginTransaction();

        $sel = $db->prepare("SELECT * FROM payment_submissions WHERE id = :id FOR UPDATE");
        $sel->execute(['id' => $submissionId]);
        $ps = $sel->fetch(PDO::FETCH_ASSOC);

        if (!$ps) {
            $db->rollBack();
            Response::json(404, 'error', 'Data pembayaran tidak ditemukan.');
        }

        if ($ps['status'] !== 'pending') {
            $db->rollBack();
            Response::json(409, 'error', 'Pembayaran ini sudah diproses sebelumnya.');
        }

        if ($action === 'reject') {
            $db->prepare("
                UPDATE payment_submissions
                   SET status = 'rejected', reject_reason = :reason, reviewed_by = :admin_id, reviewed_at = NOW()
                 WHERE id = :id
            ")->execute([
                'reason' => $rejectReason,
                'admin_id' => $user['id'],
                'id' => $submissionId,
            ]);
            $db->commit();
            Response::json(200, 'success', 'Bukti pembayaran ditolak.');
        }

        // APPROVE: activate store + extend subscription 30 or 365 days
        $days = $ps['billing_cycle'] === 'yearly' ? 365 : 30;
        $storeId = (int)$ps['store_id'];

        $db->prepare("
            UPDATE payment_submissions
               SET status = 'approved', reviewed_by = :admin_id, reviewed_at = NOW()
             WHERE id = :id
        ")->execute(['admin_id' => $user['id'], 'id' => $submissionId]);

        $curSub = $db->prepare("SELECT * FROM subscriptions WHERE store_id = :sid ORDER BY id DESC LIMIT 1 FOR UPDATE");
        $curSub->execute(['sid' => $storeId]);
        $existingSub = $curSub->fetch(PDO::FETCH_ASSOC);

        $now = new DateTimeImmutable('now');
        $baseDate = $now;
        if ($existingSub && !empty($existingSub['end_date'])) {
            $existingEnd = new DateTimeImmutable($existingSub['end_date']);
            if ($existingEnd > $now && $existingSub['status'] === 'active') {
                $baseDate = $existingEnd;
            }
        }
        $newEnd = $baseDate->modify("+{$days} days");
        $newGrace = $newEnd->modify('+7 days');

        if ($existingSub) {
            $db->prepare("
                UPDATE subscriptions
                   SET plan = 'pro',
                       status = 'active',
                       billing_cycle = :cycle,
                       start_date = :start_date,
                       end_date = :end_date,
                       grace_ends_at = :grace_ends_at,
                       suspended_at = NULL,
                       reminder_h7_sent_at = NULL,
                       reminder_h3_sent_at = NULL,
                       reminder_h1_sent_at = NULL
                 WHERE id = :id
            ")->execute([
                'cycle' => $ps['billing_cycle'],
                'start_date' => $now->format('Y-m-d H:i:s'),
                'end_date' => $newEnd->format('Y-m-d H:i:s'),
                'grace_ends_at' => $newGrace->format('Y-m-d H:i:s'),
                'id' => $existingSub['id'],
            ]);
        } else {
            $db->prepare("
                INSERT INTO subscriptions (store_id, plan, status, billing_cycle, start_date, end_date, grace_ends_at)
                VALUES (:sid, 'pro', 'active', :cycle, :start_date, :end_date, :grace_ends_at)
            ")->execute([
                'sid' => $storeId,
                'cycle' => $ps['billing_cycle'],
                'start_date' => $now->format('Y-m-d H:i:s'),
                'end_date' => $newEnd->format('Y-m-d H:i:s'),
                'grace_ends_at' => $newGrace->format('Y-m-d H:i:s'),
            ]);
        }

        // Re-activate store
        $db->prepare("UPDATE stores SET status = 'active' WHERE id = :sid")->execute(['sid' => $storeId]);

        $db->commit();

        Response::json(200, 'success', "Pembayaran disetujui! Toko aktif selama {$days} hari hingga " . $newEnd->format('d M Y'), [
            'store_id' => $storeId,
            'status' => 'active',
            'end_date' => $newEnd->format('Y-m-d H:i:s'),
        ]);
    } catch (Exception $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        Response::json(500, 'error', 'Gagal memproses approval: ' . $e->getMessage());
    }
}
