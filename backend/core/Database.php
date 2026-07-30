<?php
// File: /backend/core/Database.php

class Database {
    private static $instance = null;
    private $conn;

    // Sesuaikan dengan kredensial dari .env
    private $host;
    private $db_name;
    private $username;
    private $password;

    private function __construct() {
        $this->host = getenv('DB_HOST') ?: ($_ENV['DB_HOST'] ?? '127.0.0.1');
        $this->db_name = getenv('DB_DATABASE') ?: ($_ENV['DB_NAME'] ?? 'kedaimenu');
        $this->username = getenv('DB_USERNAME') ?: ($_ENV['DB_USER'] ?? 'root');
        $this->password = getenv('DB_PASSWORD') ?: ($_ENV['DB_PASS'] ?? '');

        try {
            $dsn = "mysql:host={$this->host};dbname={$this->db_name};charset=utf8mb4";
            $options = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, // Format data jadi array asosiatif (mirip objek JSON)
                PDO::ATTR_EMULATE_PREPARES   => false, // Keamanan ekstra untuk mencegah SQL Injection
            ];
            $this->conn = new PDO($dsn, $this->username, $this->password, $options);
        } catch(PDOException $e) {
            // Dalam environment production, jangan tampilkan pesan error asli ke publik
            die(json_encode(['status' => 'error', 'message' => 'Database connection failed.']));
        }
    }

    public static function getInstance() {
        if (!self::$instance) {
            self::$instance = new Database();
        }
        return self::$instance->conn;
    }
}
?>