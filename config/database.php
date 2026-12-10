<?php
// Connessione al database (configurazione XAMPP standard).
// Se la tua configurazione e' diversa, modifica solo questo file.
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    $db = new mysqli('localhost', 'root', '', 'unitrip');
    $db->set_charset('utf8mb4');
} catch (mysqli_sql_exception $e) {
    // Se MySQL e' spento rispondiamo comunque in JSON, non con una pagina di errore.
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['errore' => 'Database non raggiungibile']);
    exit;
}
