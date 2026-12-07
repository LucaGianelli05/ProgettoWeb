<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/ResponseHelper.php';
require_once __DIR__ . '/../helpers/RequestHelper.php';
require_once __DIR__ . '/../helpers/AuthHelper.php';
require_once __DIR__ . '/../repositories/UtenteRepository.php';
require_once __DIR__ . '/../repositories/CategoriaRepository.php';
require_once __DIR__ . '/../repositories/ViaggioRepository.php';
require_once __DIR__ . '/../controllers/AuthController.php';
require_once __DIR__ . '/../controllers/CategoriaController.php';
require_once __DIR__ . '/../controllers/ViaggioController.php';

// Sessione PHP: serve al login. Cookie non leggibile da JavaScript e non inviato da altri siti.
session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
session_start();

// --- Tabella delle rotte: [metodo, pattern, funzione da eseguire] ---
// Ogni (...) nel pattern e' un parametro numerico passato alla funzione.
// Per aggiungere un endpoint: una riga qui + un metodo nel controller.
$routes = [
    ['POST', 'auth/register', fn() => (new AuthController(new UtenteRepository($db)))->register()],
    ['POST', 'auth/login',    fn() => (new AuthController(new UtenteRepository($db)))->login()],
    ['POST', 'auth/logout',   fn() => (new AuthController(new UtenteRepository($db)))->logout()],
    ['GET',  'auth/me',       fn() => (new AuthController(new UtenteRepository($db)))->me()],

    ['GET',  'categorie',     fn() => (new CategoriaController(new CategoriaRepository($db)))->index()],

    ['GET',  'viaggi',        fn() => (new ViaggioController(new ViaggioRepository($db)))->index()],
    ['GET',  'viaggi/(\d+)',  fn($id) => (new ViaggioController(new ViaggioRepository($db)))->show($id)],
];

// --- Metodo e percorso richiesto ---
$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$base = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])), '/');

if (strpos($path, $base) !== 0) {
    ResponseHelper::error('Percorso non valido', 404);
    exit;
}
$resource = trim(substr($path, strlen($base)), '/');
if ($resource === 'index.php') {
    $resource = '';
}

// --- Dispatch + gestione centralizzata degli errori ---
try {
    $allowed = [];
    foreach ($routes as [$m, $pattern, $handler]) {
        if (preg_match('#^' . $pattern . '$#', $resource, $matches)) {
            if ($m === $method) {
                array_shift($matches);
                $handler(...array_map('intval', $matches));
                exit;
            }
            $allowed[] = $m; // percorso riconosciuto, metodo diverso
        }
    }
    if ($allowed) {
        header('Allow: ' . implode(', ', array_unique($allowed)));
        ResponseHelper::error('Metodo non consentito', 405);
    } else {
        ResponseHelper::error('Endpoint non trovato', 404);
    }
} catch (mysqli_sql_exception $e) {
    $codice = $e->getCode();
    if ($codice === 1644) {                       // SIGNAL dei trigger (es. "Viaggio completo")
        ResponseHelper::error($e->getMessage(), 409);
    } elseif ($codice === 1062) {                 // chiave duplicata
        ResponseHelper::error('Valore già esistente', 409);
    } elseif ($codice === 1213) {                 // deadlock: due richieste hanno bloccato le stesse righe
        ResponseHelper::error('Troppe richieste contemporanee, riprova', 409);
    } elseif (in_array($codice, [1451, 1452, 3819, 4025], true)) { // FK o CHECK violati
        ResponseHelper::error('Dati non validi o collegati ad altri record', 400);
    } else {
        error_log('[unitrip] ' . $codice . ' ' . $e->getMessage());
        ResponseHelper::error('Errore del database', 500);
    }
} catch (Throwable $e) {
    error_log('[unitrip] ' . $e);
    ResponseHelper::error('Errore interno del server', 500);
}