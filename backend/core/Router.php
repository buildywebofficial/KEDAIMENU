<?php
// File: /backend/core/Router.php

class Router {
    private $routes = [];

    // Menambahkan rute baru ke memori
    public function add($method, $path, $callback) {
        $this->routes[] = [
            'method' => strtoupper($method),
            'path' => $path,
            'callback' => $callback
        ];
    }

    public function dispatch($requestUri, $requestMethod) {
        // Bersihkan URI dari query string
        $parsedUrl = parse_url($requestUri);
        $path = $parsedUrl['path'];

        // FIX: Potong nama folder bawaan (base path) dari URL
        // SCRIPT_NAME akan membaca posisi index.php (misal: /backend/index.php)
        if (php_sapi_name() === 'cli-server') {
            // Built-in server PHP biasanya tidak memerlukan pemotongan base path 
            // jika dijalankan langsung di folder backend.
            $basePath = '/';
        } else {
            $basePath = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME']));
        }
        
        if ($basePath !== '/' && strpos($path, $basePath) === 0) {
            // Potong awalan string $path sepanjang karakter $basePath
            $path = substr($path, strlen($basePath));
        }


        // Pastikan $path minimal berisi '/' jika kosong
        if (empty($path)) {
            $path = '/';
        }
        // ------------------------------------------------------------

        foreach ($this->routes as $route) {
            if ($route['path'] === $path && $route['method'] === $requestMethod) {
                // Eksekusi fungsi callback jika cocok
                call_user_func($route['callback']);
                return;
            }
        }

        // Jika rute tidak ditemukan
        Response::json(404, 'error', 'Endpoint not found: ' . $path . ' | SCRIPT_NAME: ' . $_SERVER['SCRIPT_NAME'] . ' | basePath: ' . $basePath);
    }
}
?>