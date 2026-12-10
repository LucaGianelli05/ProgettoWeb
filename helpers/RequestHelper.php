<?php
class RequestHelper
{
    // Legge il body JSON della richiesta e lo restituisce come array associativo.
    // Restituisce null se il body manca o non e' un JSON valido.
    public static function jsonBody()
    {
        $data = json_decode(file_get_contents('php://input'), true);
        if (!is_array($data)) {
            return null;
        }
        return $data;
    }

    // Restituisce il campo come stringa senza spazi ai lati, oppure null se manca.
    public static function testo($data, $chiave)
    {
        if (!isset($data[$chiave]) || !is_string($data[$chiave])) {
            return null;
        }
        return trim($data[$chiave]);
    }

    // true se $data e' una data valida nel formato AAAA-MM-GG.
    public static function dataValida($data)
    {
        if (!is_string($data) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $data)) {
            return false;
        }
        $parti = explode('-', $data);
        return checkdate((int) $parti[1], (int) $parti[2], (int) $parti[0]);
    }
}
