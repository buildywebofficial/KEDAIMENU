<?php
// --- CORS HEADERS (SURAT IZIN BROWSER) ---
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Store-Subdomain, X-BuildyPOS-Secret, X-Integration-Key");

// Jika browser mengirim 'Preflight Request' (OPTIONS), langsung beri OK dan hentikan eksekusi
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/vendor/autoload.php';

// Load .env variables
$dotenv = Dotenv\Dotenv::createImmutable(__DIR__);
$dotenv->safeLoad();
require_once __DIR__ . '/core/Database.php';
require_once __DIR__ . '/core/Response.php';
require_once __DIR__ . '/core/Router.php';
require_once __DIR__ . '/core/Auth.php';
require_once __DIR__ . '/middleware/AuthMiddleware.php';
require_once __DIR__ . '/middleware/TenantScopeMiddleware.php';

$router = new Router();

// --- ENDPOINT PUBLIC ---
$router->add('GET', '/api/v1/health', function() {
    $db = Database::getInstance();
    if ($db) {
        Response::json(200, 'success', 'API is running smoothly and DB is connected!');
    }
});

// --- ENDPOINT AUTHENTICATION ---
$router->add('POST', '/api/v1/auth/register', function() {
    require_once __DIR__ . '/api/v1/auth/register.php';
});

$router->add('POST', '/api/v1/auth/login', function() {
    require_once __DIR__ . '/api/v1/auth/login.php';
});

// --- ENDPOINT TERPROTEKSI (Menggunakan Middleware) ---
$router->add('GET', '/api/v1/store/profile', function() {
    // Panggil middleware di awal controller
    $user = AuthMiddleware::check();
    
    // Jika lolos dari check(), kode di bawah ini akan tereksekusi
    Response::json(200, 'success', 'Welcome to your store profile!', [
        'user_data' => $user
    ]);
});

// --- ENDPOINT MENU PUBLIK (Multi-Tenant) ---
$router->add('GET', '/api/v1/menu/public', function() {
    require_once __DIR__ . '/api/v1/menu/public.php';
});

// --- ENDPOINT STORE MANAGEMENT (Protected by JWT) ---
$router->add('POST', '/api/v1/store/create', function() {
    require_once __DIR__ . '/api/v1/store/create.php';
});

$router->add('PUT', '/api/v1/store/update', function() {
    require_once __DIR__ . '/api/v1/store/update.php';
});

$router->add('POST', '/api/v1/store/upload-background', function() {
    require_once __DIR__ . '/api/v1/store/upload-background.php';
});

$router->add('DELETE', '/api/v1/store/upload-background', function() {
    require_once __DIR__ . '/api/v1/store/upload-background.php';
});

$router->add('POST', '/api/v1/store/upload-logo', function() {
    require_once __DIR__ . '/api/v1/store/upload-logo.php';
});

$router->add('GET', '/api/v1/store/qr', function() {
    require_once __DIR__ . '/api/v1/store/qr.php';
});

$router->add('POST', '/api/v1/menu/categories', function() {
    require_once __DIR__ . '/api/v1/menu/categories.php';
});

$router->add('GET', '/api/v1/menu/categories', function() {
    require_once __DIR__ . '/api/v1/menu/categories.php';
});

$router->add('PUT', '/api/v1/menu/categories', function() {
    require_once __DIR__ . '/api/v1/menu/categories.php';
});

$router->add('DELETE', '/api/v1/menu/categories', function() {
    require_once __DIR__ . '/api/v1/menu/categories.php';
});

$router->add('POST', '/api/v1/menu/items', function() {
    require_once __DIR__ . '/api/v1/menu/items.php';
});

$router->add('GET', '/api/v1/menu/items', function() {
    require_once __DIR__ . '/api/v1/menu/items.php';
});

$router->add('PUT', '/api/v1/menu/items', function() {
    require_once __DIR__ . '/api/v1/menu/items.php';
});

$router->add('DELETE', '/api/v1/menu/items', function() {
    require_once __DIR__ . '/api/v1/menu/items.php';
});

$router->add('POST', '/api/v1/order/create', function() {
    require_once __DIR__ . '/api/v1/order/create.php';
});

$router->add('GET', '/api/v1/order/list', function() {
    require_once __DIR__ . '/api/v1/order/list.php';
});

$router->add('PUT', '/api/v1/order/status', function() {
    require_once __DIR__ . '/api/v1/order/status.php';
});

// --- ENDPOINT ADDONS (Grup Varian & Topping) ---
$router->add('POST', '/api/v1/addons/create', function() {
    require_once __DIR__ . '/api/v1/addons/create.php';
});

$router->add('PUT', '/api/v1/addons/update', function() {
    require_once __DIR__ . '/api/v1/addons/update.php';
});

// Endpoint untuk mengambil daftar addons
$router->add('GET', '/api/v1/addons', function() {
    require_once __DIR__ . '/api/v1/addons/list.php'; 
});

// --- ENDPOINT BILLING & SUPERADMIN APPROVAL ---
$router->add('GET', '/api/v1/billing/status', function() {
    require_once __DIR__ . '/api/v1/billing/status.php';
});

$router->add('POST', '/api/v1/billing/submit-proof', function() {
    require_once __DIR__ . '/api/v1/billing/submit-proof.php';
});

$router->add('GET', '/api/v1/admin/payments', function() {
    require_once __DIR__ . '/api/v1/admin/payments.php';
});

$router->add('POST', '/api/v1/admin/payments', function() {
    require_once __DIR__ . '/api/v1/admin/payments.php';
});

// --- ENDPOINT SYNC BUILDYPOS ---
$router->add('POST', '/api/v1/sync/link-buildypos', function() {
    require_once __DIR__ . '/api/v1/sync/link-buildypos.php';
});

$router->add('POST', '/api/v1/sync/from-buildypos', function() {
    require_once __DIR__ . '/api/v1/sync/from-buildypos.php';
});

$requestUri = $_SERVER['REQUEST_URI'];
$requestMethod = $_SERVER['REQUEST_METHOD'];

$router->dispatch($requestUri, $requestMethod);
?>