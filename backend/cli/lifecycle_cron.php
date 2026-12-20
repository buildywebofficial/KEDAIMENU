<?php
// File: /backend/cli/lifecycle_cron.php
// Usage: php /var/www/html/cli/lifecycle_cron.php [--grace-seconds=604800] [--delete-seconds=2592000] [--store-id=N]

require_once __DIR__ . '/../vendor/autoload.php';
$dotenv = Dotenv\Dotenv::createImmutable(__DIR__ . '/..');
$dotenv->safeLoad();
require_once __DIR__ . '/../core/Database.php';

$opts = getopt('', ['grace-seconds::', 'delete-seconds::', 'store-id::']);
$graceSeconds = isset($opts['grace-seconds']) ? (int)$opts['grace-seconds'] : (7 * 86400);   // Default: H+7
$deleteSeconds = isset($opts['delete-seconds']) ? (int)$opts['delete-seconds'] : (30 * 86400); // Default: H+30
$filterStoreId = isset($opts['store-id']) ? (int)$opts['store-id'] : null;

$db = Database::getInstance();
$now = time();
$nowSql = date('Y-m-d H:i:s', $now);

$summary = [
    'ran_at' => $nowSql,
    'reminders_h7' => [],
    'reminders_h3' => [],
    'reminders_h1' => [],
    'moved_to_grace' => [],
    'suspended' => [],
    'deleted' => [],
    'backups' => [],
];

$sql = "
    SELECT s.id AS store_id, s.owner_id, s.name AS store_name, s.subdomain, s.status AS store_status, s.sync_mode,
           sub.id AS sub_id, sub.plan, sub.status AS sub_status, sub.start_date, sub.end_date,
           sub.grace_ends_at, sub.suspended_at,
           sub.reminder_h7_sent_at, sub.reminder_h3_sent_at, sub.reminder_h1_sent_at
      FROM stores s
      JOIN subscriptions sub ON sub.id = (
          SELECT id FROM subscriptions WHERE store_id = s.id ORDER BY id DESC LIMIT 1
      )
     WHERE s.sync_mode = 'standalone'
       AND sub.plan <> 'vip'
";
$params = [];
if ($filterStoreId) {
    $sql .= " AND s.id = :filter_sid";
    $params['filter_sid'] = $filterStoreId;
}

$stmt = $db->prepare($sql);
$stmt->execute($params);
$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

foreach ($rows as $r) {
    $storeId = (int)$r['store_id'];
    $subId = (int)$r['sub_id'];
    $endTs = strtotime($r['end_date']);
    $secondsLeft = $endTs - $now;

    // 1. Pre-expiry Reminders (H-7, H-3, H-1 — idempotent)
    if (in_array($r['sub_status'], ['trial', 'active'], true) && $secondsLeft > 0) {
        if ($secondsLeft <= 7 * 86400 && empty($r['reminder_h7_sent_at'])) {
            $db->prepare("UPDATE subscriptions SET reminder_h7_sent_at = :now WHERE id = :id")
               ->execute(['now' => $nowSql, 'id' => $subId]);
            $summary['reminders_h7'][] = $r['subdomain'];
        }
        if ($secondsLeft <= 3 * 86400 && empty($r['reminder_h3_sent_at'])) {
            $db->prepare("UPDATE subscriptions SET reminder_h3_sent_at = :now WHERE id = :id")
               ->execute(['now' => $nowSql, 'id' => $subId]);
            $summary['reminders_h3'][] = $r['subdomain'];
        }
        if ($secondsLeft <= 1 * 86400 && empty($r['reminder_h1_sent_at'])) {
            $db->prepare("UPDATE subscriptions SET reminder_h1_sent_at = :now WHERE id = :id")
               ->execute(['now' => $nowSql, 'id' => $subId]);
            $summary['reminders_h1'][] = $r['subdomain'];
        }
        continue;
    }

    // 2. Trial/Active Expired -> Grace Period (H+0 .. H+7)
    $graceEndTs = !empty($r['grace_ends_at']) ? strtotime($r['grace_ends_at']) : ($endTs + $graceSeconds);
    if (in_array($r['sub_status'], ['trial', 'active'], true) && $endTs <= $now) {
        $graceEndSql = date('Y-m-d H:i:s', $graceEndTs);
        $db->prepare("UPDATE subscriptions SET status = 'grace', grace_ends_at = :g WHERE id = :id")
           ->execute(['g' => $graceEndSql, 'id' => $subId]);
        $r['sub_status'] = 'grace';
        $r['grace_ends_at'] = $graceEndSql;
        $summary['moved_to_grace'][] = $r['subdomain'];
    }

    // 3. Grace Period Passed (H+7) -> Suspend Automatically
    if ($r['sub_status'] === 'grace' && $graceEndTs <= $now) {
        $db->beginTransaction();
        $db->prepare("UPDATE subscriptions SET status = 'suspended', suspended_at = :now WHERE id = :id")
           ->execute(['now' => $nowSql, 'id' => $subId]);
        $db->prepare("UPDATE stores SET status = 'suspended' WHERE id = :sid")
           ->execute(['sid' => $storeId]);
        $db->commit();
        $r['sub_status'] = 'suspended';
        $r['suspended_at'] = $nowSql;
        $summary['suspended'][] = $r['subdomain'];
    }

    // 4. H+30 Passed after expiry -> Auto-Backup + Auto-Delete cleanly (skip if pending payment exists)
    $deleteAtTs = $endTs + $deleteSeconds;
    if ($r['sub_status'] === 'suspended' && $deleteAtTs <= $now) {
        $pendingPay = $db->prepare("SELECT COUNT(*) FROM payment_submissions WHERE store_id = :sid AND status = 'pending'");
        $pendingPay->execute(['sid' => $storeId]);
        if ((int)$pendingPay->fetchColumn() > 0) {
            continue;
        }

        // Auto-backup store snapshot before deletion
        $backupDir = __DIR__ . '/../uploads/backups/expired';
        if (!is_dir($backupDir)) {
            mkdir($backupDir, 0777, true);
        }
        $backupFile = $backupDir . "/store_{$storeId}_{$r['subdomain']}_" . date('Ymd_His') . ".json";
        $snapshot = [
            'deleted_at' => $nowSql,
            'store' => $r,
            'menu_categories' => $db->query("SELECT * FROM menu_categories WHERE store_id = {$storeId}")->fetchAll(PDO::FETCH_ASSOC),
            'menu_items' => $db->query("SELECT * FROM menu_items WHERE store_id = {$storeId}")->fetchAll(PDO::FETCH_ASSOC),
            'orders' => $db->query("SELECT * FROM orders WHERE store_id = {$storeId}")->fetchAll(PDO::FETCH_ASSOC),
            'users' => $db->query("SELECT id, name, email, role, store_id FROM users WHERE store_id = {$storeId} OR id = " . (int)$r['owner_id'])->fetchAll(PDO::FETCH_ASSOC),
        ];
        file_put_contents($backupFile, json_encode($snapshot, JSON_PRETTY_PRINT));
        $summary['backups'][] = $backupFile;

        // Transactional cascade delete with FOREIGN_KEY_CHECKS=1
        $db->beginTransaction();
        $db->exec("SET FOREIGN_KEY_CHECKS = 1");
        $db->prepare("DELETE FROM wa_logs WHERE store_id = :sid OR order_id IN (SELECT id FROM orders WHERE store_id = :sid2)")->execute(['sid' => $storeId, 'sid2' => $storeId]);
        $db->prepare("DELETE FROM voucher_usage WHERE order_id IN (SELECT id FROM orders WHERE store_id = :sid) OR voucher_id IN (SELECT id FROM vouchers WHERE store_id = :sid2)")->execute(['sid' => $storeId, 'sid2' => $storeId]);
        $db->prepare("DELETE FROM order_item_addons WHERE order_item_id IN (SELECT oi.id FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.store_id = :sid) OR addon_id IN (SELECT a.id FROM addons a JOIN addon_groups ag ON ag.id = a.addon_group_id WHERE ag.store_id = :sid2)")->execute(['sid' => $storeId, 'sid2' => $storeId]);
        $db->prepare("DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE store_id = :sid) OR menu_item_id IN (SELECT id FROM menu_items WHERE store_id = :sid2)")->execute(['sid' => $storeId, 'sid2' => $storeId]);
        $db->prepare("DELETE FROM orders WHERE store_id = :sid")->execute(['sid' => $storeId]);
        $db->prepare("DELETE FROM menu_item_addon_groups WHERE menu_item_id IN (SELECT id FROM menu_items WHERE store_id = :sid) OR addon_group_id IN (SELECT id FROM addon_groups WHERE store_id = :sid2)")->execute(['sid' => $storeId, 'sid2' => $storeId]);
        $db->prepare("DELETE FROM addons WHERE addon_group_id IN (SELECT id FROM addon_groups WHERE store_id = :sid)")->execute(['sid' => $storeId]);
        $db->prepare("DELETE FROM addon_groups WHERE store_id = :sid")->execute(['sid' => $storeId]);
        $db->prepare("DELETE FROM menu_items WHERE store_id = :sid")->execute(['sid' => $storeId]);
        $db->prepare("DELETE FROM menu_categories WHERE store_id = :sid")->execute(['sid' => $storeId]);
        $db->prepare("DELETE FROM table_qr WHERE store_id = :sid")->execute(['sid' => $storeId]);
        $db->prepare("DELETE FROM vouchers WHERE store_id = :sid")->execute(['sid' => $storeId]);
        $db->prepare("DELETE FROM store_music_selections WHERE store_id = :sid")->execute(['sid' => $storeId]);
        $db->prepare("DELETE FROM payment_submissions WHERE store_id = :sid")->execute(['sid' => $storeId]);
        $db->prepare("DELETE FROM subscriptions WHERE store_id = :sid")->execute(['sid' => $storeId]);

        $ownerIds = $db->query("SELECT id FROM users WHERE (store_id = {$storeId} OR id = " . (int)$r['owner_id'] . ") AND role <> 'superadmin'")->fetchAll(PDO::FETCH_COLUMN);
        $db->prepare("UPDATE users SET store_id = NULL WHERE store_id = :sid")->execute(['sid' => $storeId]);
        $db->prepare("DELETE FROM stores WHERE id = :sid")->execute(['sid' => $storeId]);
        if (!empty($ownerIds)) {
            $in = implode(',', array_map('intval', $ownerIds));
            $db->exec("DELETE FROM users WHERE id IN ({$in}) AND role <> 'superadmin'");
        }
        $db->commit();

        $summary['deleted'][] = $r['subdomain'];
    }
}

echo json_encode($summary, JSON_PRETTY_PRINT) . "\n";
