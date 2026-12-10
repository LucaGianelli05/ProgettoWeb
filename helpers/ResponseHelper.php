<?php
class ResponseHelper
{
    public static function json($data, $status = 200)
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    }

    // $campi: errori dei singoli campi (es. ['email' => '...']), mostrati vicino agli input.
    public static function error($message, $status, $campi = [])
    {
        $body = ['errore' => $message];
        if (count($campi) > 0) {
            $body['campi'] = $campi;
        }
        self::json($body, $status);
    }

    // 204 No Content: risposta senza body, quindi niente json()
    public static function noContent()
    {
        http_response_code(204);
    }
}
