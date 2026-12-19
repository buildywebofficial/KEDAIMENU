<?php
// File: /backend/api/v1/sync/from-buildypos.php
// One-way sync: BuildyPOS (Source of Truth) -> KEDAIMENU

$headers = function_exists('getallheaders') ? array_change_key_case(getallheaders(), CASE_LOWER) : [];
$providedSecret = $headers['x-buildypos-secret'] ?? ($_SERVER['HTTP_X_BUILDYPOS_SECRET'] ?? '');
$data = json_decode(file_get_contents('php://input'), true) ?: [];

if ($providedSecret === '' && !empty($data['sync_secret'])) {
    $providedSecret = (string)$data['sync_secret'];
}

$tenantId = trim((string)($data['tenant_id'] ?? ''));
$storeIdInput = isset($data['store_id']) ? (int)$data['store_id'] : 0;

if ($providedSecret === '' || ($tenantId === '' && $storeIdInput <= 0)) {
    Response::json(401, 'error', 'Header X-BuildyPOS-Secret dan tenant_id wajib disertakan.');
}

$db = Database::getInstance();

if ($tenantId !== '') {
    $stmt = $db->prepare("SELECT * FROM stores WHERE buildypos_tenant_id = :tid LIMIT 1");
    $stmt->execute(['tid' => $tenantId]);
} else {
    $stmt = $db->prepare("SELECT * FROM stores WHERE id = :id LIMIT 1");
    $stmt->execute(['id' => $storeIdInput]);
}
$store = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$store || $store['sync_mode'] !== 'buildypos_linked') {
    Response::json(404, 'error', 'Toko linked BuildyPOS tidak ditemukan.');
}

if (empty($store['buildypos_sync_secret']) || !hash_equals($store['buildypos_sync_secret'], $providedSecret)) {
    Response::json(401, 'error', 'Secret sinkronisasi tidak valid.');
}

// Support pull mode if categories/products not supplied in body
$categories = $data['categories'] ?? null;
$products = $data['products'] ?? null;

if (!is_array($categories) || !is_array($products)) {
    $internalBase = rtrim(getenv('BUILDYPOS_INTERNAL_URL') ?: 'http://172.17.0.1:8890', '/');
    $ch = curl_init($internalBase . '/api/integration/catalog');
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 15,
        CURLOPT_HTTPHEADER => [
            'Host: ' . $store['buildypos_tenant_domain'],
            'Accept: application/json',
            'X-BuildyPOS-Secret: ' . $store['buildypos_sync_secret'],
            'X-Forwarded-Proto: https',
        ],
    ]);
    $respBody = curl_exec($ch);
    $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlErr = curl_error($ch);
    curl_close($ch);

    if ($curlErr || $httpCode !== 200) {
        Response::json(502, 'error', "Gagal mengambil katalog dari BuildyPOS (HTTP {$httpCode}): {$curlErr}");
    }

    $catalog = json_decode($respBody, true);
    $categories = $catalog['categories'] ?? [];
    $products = $catalog['products'] ?? [];
}

$storeId = (int)$store['id'];

try {
    $db->beginTransaction();

    // 1. Upsert categories
    $catMap = []; // external_category_id => local menu_categories.id
    $selCat = $db->prepare("SELECT id FROM menu_categories WHERE store_id = :sid AND external_category_id = :ext_id LIMIT 1");
    $insCat = $db->prepare("INSERT INTO menu_categories (store_id, external_category_id, name, sort_order) VALUES (:sid, :ext_id, :name, :sort_order)");
    $updCat = $db->prepare("UPDATE menu_categories SET name = :name, sort_order = :sort_order WHERE id = :id");

    foreach ($categories as $idx => $cat) {
        $extCatId = (int)($cat['id'] ?? 0);
        $catName = trim((string)($cat['name'] ?? 'Lainnya'));
        if ($extCatId <= 0) continue;

        $selCat->execute(['sid' => $storeId, 'ext_id' => $extCatId]);
        $row = $selCat->fetch(PDO::FETCH_ASSOC);
        if ($row) {
            $updCat->execute(['name' => $catName, 'sort_order' => $idx, 'id' => $row['id']]);
            $catMap[$extCatId] = (int)$row['id'];
        } else {
            $insCat->execute(['sid' => $storeId, 'ext_id' => $extCatId, 'name' => $catName, 'sort_order' => $idx]);
            $catMap[$extCatId] = (int)$db->lastInsertId();
        }
    }

    // Fallback category for uncategorized products
    $getFallbackCategory = function () use ($db, $storeId): int {
        $s = $db->prepare("SELECT id FROM menu_categories WHERE store_id = :sid AND external_category_id = 0 LIMIT 1");
        $s->execute(['sid' => $storeId]);
        $r = $s->fetch(PDO::FETCH_ASSOC);
        if ($r) return (int)$r['id'];
        $i = $db->prepare("INSERT INTO menu_categories (store_id, external_category_id, name, sort_order) VALUES (:sid, 0, 'Lainnya', 999)");
        $i->execute(['sid' => $storeId]);
        return (int)$db->lastInsertId();
    };

    // 2. Upsert menu_items + availability based on BuildyPOS stock
    $selItem = $db->prepare("SELECT id FROM menu_items WHERE store_id = :sid AND external_product_id = :ext_id LIMIT 1");
    $insItem = $db->prepare("
        INSERT INTO menu_items (store_id, external_product_id, menu_category_id, name, description, price, image_url, is_available)
        VALUES (:sid, :ext_id, :cat_id, :name, :description, :price, :image_url, :is_available)
    ");
    $updItem = $db->prepare("
        UPDATE menu_items
           SET menu_category_id = :cat_id,
               name = :name,
               description = :description,
               price = :price,
               image_url = :image_url,
               is_available = :is_available
         WHERE id = :id
    ");

    $syncedExtProductIds = [];
    $itemsUnavailable = 0;

    foreach ($products as $p) {
        $extProdId = (int)($p['id'] ?? 0);
        if ($extProdId <= 0) continue;

        $extCatId = (int)($p['category_id'] ?? 0);
        $localCatId = $catMap[$extCatId] ?? $getFallbackCategory();

        $name = trim((string)($p['name'] ?? 'Produk'));
        $description = (string)($p['description'] ?? '');
        $price = (float)($p['selling_price'] ?? 0);
        if (!empty($p['has_variants']) && !empty($p['variants'])) {
            $prices = array_map(fn($v) => (float)$v['price'], $p['variants']);
            if (!empty($prices)) {
                $price = min($prices);
            }
        }

        $imageUrl = $p['image_url'] ?? ($p['image'] ?? null);
        $unlimited = !empty($p['unlimited_stock']);
        $stock = (int)($p['stock'] ?? 0);
        $isActive = array_key_exists('is_active', $p) ? (bool)$p['is_active'] : true;
        $isAvailable = ($isActive && ($unlimited || $stock > 0)) ? 1 : 0;
        if ($isAvailable === 0) {
            $itemsUnavailable++;
        }

        $selItem->execute(['sid' => $storeId, 'ext_id' => $extProdId]);
        $existingItem = $selItem->fetch(PDO::FETCH_ASSOC);

        if ($existingItem) {
            $updItem->execute([
                'cat_id' => $localCatId,
                'name' => $name,
                'description' => $description,
                'price' => $price,
                'image_url' => $imageUrl,
                'is_available' => $isAvailable,
                'id' => $existingItem['id'],
            ]);
        } else {
            $insItem->execute([
                'sid' => $storeId,
                'ext_id' => $extProdId,
                'cat_id' => $localCatId,
                'name' => $name,
                'description' => $description,
                'price' => $price,
                'image_url' => $imageUrl,
                'is_available' => $isAvailable,
            ]);
        }

        $syncedExtProductIds[] = $extProdId;
    }

    // Mark any previously synced items that were removed/deactivated in BuildyPOS as unavailable
    if (!empty($syncedExtProductIds)) {
        $placeholders = implode(',', array_fill(0, count($syncedExtProductIds), '?'));
        $disableStmt = $db->prepare("
            UPDATE menu_items
               SET is_available = 0
             WHERE store_id = ?
               AND external_product_id IS NOT NULL
               AND external_product_id NOT IN ({$placeholders})
        ");
        $disableStmt->execute(array_merge([$storeId], $syncedExtProductIds));
    } else {
        $db->prepare("UPDATE menu_items SET is_available = 0 WHERE store_id = :sid AND external_product_id IS NOT NULL")
           ->execute(['sid' => $storeId]);
    }

    // Update store sync timestamp
    $now = date('Y-m-d H:i:s');
    $db->prepare("UPDATE stores SET last_synced_at = :ts WHERE id = :id")->execute([
        'ts' => $now,
        'id' => $storeId,
    ]);

    $db->commit();

    Response::json(200, 'success', 'Katalog berhasil disinkronkan dari BuildyPOS.', [
        'store_id' => $storeId,
        'subdomain' => $store['subdomain'],
        'categories_synced' => count($catMap),
        'items_synced' => count($syncedExtProductIds),
        'items_unavailable' => $itemsUnavailable,
        'last_synced_at' => $now,
    ]);
} catch (Exception $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    Response::json(500, 'error', 'Gagal sinkronisasi katalog: ' . $e->getMessage());
}
