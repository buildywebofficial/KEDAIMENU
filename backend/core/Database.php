<?php
// File: /backend/core/Database.php

class Database {
    private static $instance = null;
    private $conn;

    // Sesuaikan dengan kredensial server lokalmu
    private $host = '127.0.0.1';
    private $db_name = 'kedaimenu';
    private $username = 'root';
    private $password = 'sasasasa';

    private function __construct() {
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