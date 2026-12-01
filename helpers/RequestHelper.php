<?php
class RequestHelper {
    // Legge il body JSON (POST/PUT). Restituisce null se non e' JSON valido.
    public static function body(): ?array {
        $data = json_decode(file_get_contents('php://input'), true);
        return is_array($data) ? $data : null;
    }
}