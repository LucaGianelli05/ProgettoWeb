<?php
class ResponseHelper {
    public static function json($data, int $status = 200): void {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    }

    public static function error(string $message, int $status): void {
        self::json(['errore' => $message], $status);
    }

    // 204 non prevede body: non usare json().
    public static function noContent(): void {
        http_response_code(204);
    }
}
