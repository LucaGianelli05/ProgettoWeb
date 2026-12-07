<?php
// Configurazione XAMPP standard. Se la tua è diversa, modifica solo questo file.
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    $db = mysqli_init();
    // Interi e float tornano come numeri (non stringhe) nel JSON.
    $db->options(MYSQLI_OPT_INT_AND_FLOAT_NATIVE, 1);
    $db->real_connect('localhost', 'root', '', 'unitrip');
    $db->set_charset('utf8mb4');
} catch (mysqli_sql_exception $e) {
    // Questo file e' incluso fuori dal try/catch di index.php: senza questo blocco,
    // con MySQL spento Apache mostrerebbe una pagina d'errore PHP invece di JSON.
    error_log('[unitrip] connessione al database fallita: ' . $e->getMessage());
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['errore' => 'Database non raggiungibile'], JSON_UNESCAPED_UNICODE);
    exit;
}