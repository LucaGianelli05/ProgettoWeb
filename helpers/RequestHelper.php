<?php
class RequestHelper
{
    // Body JSON -> array associativo, oppure null se mancante o non valido.
    public static function jsonBody()
    {
        $data = json_decode(file_get_contents('php://input'), true);
        return is_array($data) ? $data : null;
    }

    // Valore stringa ripulito dagli spazi; null se il campo manca o non e' una stringa.
    public static function testo($data, $chiave)
    {
        if (!isset($data[$chiave]) || !is_string($data[$chiave])) {
            return null;
        }
        return trim($data[$chiave]);
    }
}