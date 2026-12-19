<?php
// File: /backend/api/v1/sync/link-buildypos.php
// Server-to-server 1-click link & store provisioning from BuildyPOS

$expectedKey = getenv('KEDAIMENU_PROVISION_SECRET') ?: 'bpos_km_sync_2026_secret';
$headers = function_exists('getallheaders') ? array_change_key_case(getallheaders(), CASE_LOWER) : [];
$providedKey = $headers['x-integration-key'] ?? ($_SERVER['HTTP_X_INTEGRATION_KEY'] ?? '');

if (!$providedKey || !hash_equals($expectedKey, $providedKey)) {
    Response::json(401, 'error', 'Integration key tidak valid.');
}

$data = json_decode(file_get_contents('php://input'), true) ?: [];
$tenantId = trim((string)($data['tenant_id'] ?? ''));
$tenantDomain = trim((string)($data['tenant_domain'] ?? ''));
$storeName = trim((string)($data['store_name'] ?? ''));
$requestedSubdomain = strtolower(preg_replace('/[^a-z0-9-]/', '', (string)($data['subdomain'] ?? $tenantId)));
$ownerEmail = trim((string)($data['owner_email'] ?? ''));
$ownerName = trim((string)($data['owner_name'] ?? $storeName ?: 'Owner'));
$themeColor = trim((string)($data['theme_color'] ?? '#0059D9'));
$slogan = trim((string)($data['slogan'] ?? ''));

if ($tenantId === '' || $tenantDomain === '' || $storeName === '') {
    Response::json(400, 'error', 'tenant_id, tenant_domain, dan store_name wajib diisi.');
}

if ($requestedSubdomain === '') {
    $requestedSubdomain = 'toko-' . substr(bin2hex(random_bytes(3)), 0, 6);
}

$db = Database::getInstance();

try {
    $db->beginTransaction();

    // Check if already linked to this BuildyPOS tenant
    $stmt = $db->prepare("SELECT * FROM stores WHERE buildypos_tenant_id = :tid LIMIT 1");
    $stmt->execute(['tid' => $tenantId]);
    $existing = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($existing) {
        $secret = !empty($existing['buildypos_sync_secret'])
            ? $existing['buildypos_sync_secret']
            : bin2hex(random_bytes(32));

        $upd = $db->prepare("
            UPDATE stores
               SET sync_mode = 'buildypos_linked',
                   buildypos_tenant_domain = :domain,
                   buildypos_sync_secret = :secret,
                   name = :name,
                   theme_color = :theme_color,
                   slogan = COALESCE(NULLIF(:slogan, ''), slogan),
                   order_online_enabled = 1,
                   status = 'active'
             WHERE id = :id
        ");
        $upd->execute([
            'domain' => $tenantDomain,
            'secret' => $secret,
            'name' => $storeName,
            'theme_color' => $themeColor,
            'slogan' => $slogan,
            'id' => $existing['id'],
        ]);

        $db->commit();

        Response::json(200, 'success', 'Toko BuildyPOS sudah terhubung ke KEDAIMENU.', [
            'store_id' => (int)$existing['id'],
            'subdomain' => $existing['subdomain'],
            'public_url' => "https://{$existing['subdomain']}.kedaimenu.pro",
            'sync_secret' => $secret,
            'sync_mode' => 'buildypos_linked',
            'already_linked' => true,
        ]);
    }

    // Ensure unique subdomain (never hijack existing standalone store like lokabrew!)
    $subdomain = $requestedSubdomain;
    $checkSub = $db->prepare("SELECT id FROM stores WHERE subdomain = :sub LIMIT 1");
    $checkSub->execute(['sub' => $subdomain]);
    if ($checkSub->fetch()) {
        $subdomain = $requestedSubdomain . '-pos';
        $checkSub->execute(['sub' => $subdomain]);
        if ($checkSub->fetch()) {
            $subdomain = $requestedSubdomain . '-' . substr(bin2hex(random_bytes(2)), 0, 4);
        }
    }

    // Create owner user in KEDAIMENU for dashboard access (theme/music/QR)
    $email = $ownerEmail !== '' ? $ownerEmail : "{$subdomain}@linked.buildypos.store";
    $userStmt = $db->prepare("SELECT id FROM users WHERE email = :email LIMIT 1");
    $userStmt->execute(['email' => $email]);
    $userRow = $userStmt->fetch(PDO::FETCH_ASSOC);

    if ($userRow) {
        // Avoid email collision with existing standalone owner
        $email = "{$subdomain}+bpos@linked.buildypos.store";
    }

    $randomPasswordHash = password_hash(bin2hex(random_bytes(16)), PASSWORD_BCRYPT);
    $insUser = $db->prepare("INSERT INTO users (name, email, password_hash, role, store_id) VALUES (:name, :email, :pass, 'owner', NULL)");
    $insUser->execute([
        'name' => $ownerName,
        'email' => $email,
        'pass' => $randomPasswordHash,
    ]);
    $ownerId = (int)$db->lastInsertId();

    // Resolve valid store_categories.id (FK NOT NULL)
    $catId = $db->query("SELECT id FROM store_categories ORDER BY id ASC LIMIT 1")->fetchColumn();
    if (!$catId) {
        $db->exec("INSERT INTO store_categories (name) VALUES ('Cafe & Resto')");
        $catId = (int)$db->lastInsertId();
    } else {
        $catId = (int)$catId;
    }

    $secret = bin2hex(random_bytes(32));
    $insStore = $db->prepare("
        INSERT INTO stores (
            owner_id, category_id, name, slogan, subdomain, theme_color,
            order_online_enabled, status, sync_mode,
            buildypos_tenant_id, buildypos_tenant_domain, buildypos_sync_secret
        ) VALUES (
            :owner_id, :category_id, :name, :slogan, :subdomain, :theme_color,
            1, 'active', 'buildypos_linked',
            :tid, :domain, :secret
        )
    ");
    $insStore->execute([
        'owner_id' => $ownerId,
        'category_id' => $catId,
        'name' => $storeName,
        'slogan' => $slogan,
        'subdomain' => $subdomain,
        'theme_color' => $themeColor,
        'tid' => $tenantId,
        'domain' => $tenantDomain,
        'secret' => $secret,
    ]);
    $storeId = (int)$db->lastInsertId();

    $db->prepare("UPDATE users SET store_id = :sid WHERE id = :uid")->execute([
        'sid' => $storeId,
        'uid' => $ownerId,
    ]);

    $db->commit();

    Response::json(201, 'success', 'Toko berhasil dihubungkan ke KEDAIMENU.', [
        'store_id' => $storeId,
        'subdomain' => $subdomain,
        'public_url' => "https://{$subdomain}.kedaimenu.pro",
        'sync_secret' => $secret,
        'sync_mode' => 'buildypos_linked',
        'already_linked' => false,
    ]);
} catch (Exception $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    Response::json(500, 'error', 'Gagal menghubungkan ke KEDAIMENU: ' . $e->getMessage());
}
