<?php
// File: /backend/core/Response.php

class Response {
    public static function json($statusCode, $status, $message, $data = null) {
        // Set header agar client tahu ini adalah format JSON
        header("Access-Control-Allow-Origin: *");
        header("Content-Type: application/json; charset=UTF-8");
        header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
        header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");

        // Jika request adalah OPTIONS (Preflight dari React), langsung kembalikan status 200
        if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
            http_response_code(200);
            exit();
        }

        http_response_code($statusCode);
        $response = [
            'status' => $status,
            'message' => $message
        ];

        if ($data !== null) {
            $response['data'] = $data;
        }

        echo json_encode($response);
        exit(); // Hentikan eksekusi script setelah mengirim respons
    }
}
?>