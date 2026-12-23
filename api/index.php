<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/ResponseHelper.php';
require_once __DIR__ . '/../helpers/RequestHelper.php';
require_once __DIR__ . '/../helpers/AuthHelper.php';
require_once __DIR__ . '/../repositories/UtenteRepository.php';
require_once __DIR__ . '/../repositories/CategoriaRepository.php';
require_once __DIR__ . '/../repositories/ViaggioRepository.php';
require_once __DIR__ . '/../repositories/IscrizioneRepository.php';
require_once __DIR__ . '/../repositories/NotificaRepository.php';
require_once __DIR__ . '/../controllers/AuthController.php';
require_once __DIR__ . '/../controllers/CategoriaController.php';
require_once __DIR__ . '/../controllers/ViaggioController.php';
require_once __DIR__ . '/../controllers/IscrizioneController.php';
require_once __DIR__ . '/../controllers/UtenteController.php';
require_once __DIR__ . '/../controllers/NotificaController.php';
require_once __DIR__ . '/../repositories/AdminRepository.php';
require_once __DIR__ . '/../controllers/AdminController.php';

// Sessione PHP: il cookie non e' leggibile da JavaScript (httponly)
// e non viene inviato dalle richieste che partono da altri siti (samesite).
session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
session_start();

// Risponde 405 indicando i metodi consentiti per quella risorsa.
function metodoNonConsentito($metodi)
{
    header('Allow: ' . $metodi);
    ResponseHelper::error('Metodo non consentito', 405);
}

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

// --- Repository e controller ---
$utenteRepository = new UtenteRepository($db);
$viaggioRepository = new ViaggioRepository($db);
$iscrizioneRepository = new IscrizioneRepository($db);
$notificaRepository = new NotificaRepository($db);

$authController = new AuthController($utenteRepository);
$categoriaController = new CategoriaController(new CategoriaRepository($db));
$viaggioController = new ViaggioController($viaggioRepository, $iscrizioneRepository);
$iscrizioneController = new IscrizioneController($iscrizioneRepository, $viaggioRepository, $notificaRepository);
$utenteController = new UtenteController($utenteRepository, $viaggioRepository);
$notificaController = new NotificaController($notificaRepository);

$adminController = new AdminController(
    new AdminRepository($db),
    $utenteRepository,
    $iscrizioneRepository
);

// --- Routing: la coppia metodo + percorso sceglie il metodo del controller ---
try {
    // Non c'e' un cron: a ogni richiesta annulliamo i viaggi con le iscrizioni chiuse
    // che non hanno raggiunto il minimo di partecipanti (gli iscritti ricevono una notifica).
    $viaggioRepository->annullaSottoMinimo();

    if ($resource === 'auth/register') {
        if ($method === 'POST') $authController->register();
        else metodoNonConsentito('POST');

    } elseif ($resource === 'auth/login') {
        if ($method === 'POST') $authController->login();
        else metodoNonConsentito('POST');

    } elseif ($resource === 'auth/logout') {
        if ($method === 'POST') $authController->logout();
        else metodoNonConsentito('POST');

    } elseif ($resource === 'auth/me') {
        if ($method === 'GET') $authController->me();
        else metodoNonConsentito('GET');

    } elseif ($resource === 'categorie') {
        if ($method === 'GET') $categoriaController->index();
        else metodoNonConsentito('GET');

    } elseif ($resource === 'profilo') {
        if ($method === 'GET') $utenteController->profilo();
        elseif ($method === 'PUT') $utenteController->aggiornaProfilo();
        else metodoNonConsentito('GET, PUT');

    } elseif ($resource === 'me/viaggi') {
        if ($method === 'GET') $viaggioController->miei();
        else metodoNonConsentito('GET');

    } elseif ($resource === 'viaggi') {
        if ($method === 'GET') $viaggioController->index();
        elseif ($method === 'POST') $viaggioController->store();
        else metodoNonConsentito('GET, POST');

    } elseif (preg_match('#^viaggi/(\d+)$#', $resource, $matches)) {
        // es. viaggi/3  ->  $matches[1] = "3"
        $id = (int) $matches[1];
        if ($method === 'GET') $viaggioController->show($id);
        else metodoNonConsentito('GET');

    } elseif (preg_match('#^viaggi/(\d+)/annulla$#', $resource, $matches)) {
        $id = (int) $matches[1];
        if ($method === 'POST') $viaggioController->annulla($id);
        else metodoNonConsentito('POST');

    } elseif ($resource === 'notifiche') {
        if ($method === 'GET') $notificaController->index();
        else metodoNonConsentito('GET');

    } elseif ($resource === 'notifiche/lette') {
        if ($method === 'PUT') $notificaController->segnaLette();
        else metodoNonConsentito('PUT');

    } elseif (preg_match('#^viaggi/(\d+)/iscrizione$#', $resource, $matches)) {
        $id = (int) $matches[1];
        if ($method === 'POST') $iscrizioneController->iscriviti($id);
        elseif ($method === 'DELETE') $iscrizioneController->esci($id);
        else metodoNonConsentito('POST, DELETE');

    } elseif (preg_match('#^viaggi/(\d+)/iscrizioni/(\d+)$#', $resource, $matches)) {
        // es. viaggi/1/iscrizioni/4  ->  viaggio 1, utente 4
        $id = (int) $matches[1];
        $idUtente = (int) $matches[2];
        if ($method === 'PUT') $iscrizioneController->decidi($id, $idUtente);
        else metodoNonConsentito('PUT');

    } elseif ($resource === 'admin/dashboard') {
        if ($method === 'GET') $adminController->dashboard();
        else metodoNonConsentito('GET');

    } elseif ($resource === 'admin/utenti') {
        if ($method === 'GET') $adminController->utenti();
        else metodoNonConsentito('GET');

    } elseif (preg_match('#^admin/utenti/(\d+)/stato$#', $resource, $matches)) {
        $id = (int) $matches[1];

        if ($method === 'PUT') $adminController->aggiornaStato($id);
        else metodoNonConsentito('PUT');

    } elseif ($resource === 'admin/viaggi') {
        if ($method === 'GET') $adminController->viaggi();
        else metodoNonConsentito('GET');

    } elseif (preg_match('#^admin/viaggi/(\d+)/partecipanti/(\d+)$#', $resource, $matches)) {
        // es. admin/viaggi/1/partecipanti/4  ->  viaggio 1, utente 4
        $id = (int) $matches[1];
        $idUtente = (int) $matches[2];
        if ($method === 'DELETE') $adminController->rimuoviPartecipante($id, $idUtente);
        else metodoNonConsentito('DELETE');

    } else {
        ResponseHelper::error('Endpoint non trovato', 404);
    }

} catch (mysqli_sql_exception $e) {
    $codice = $e->getCode();
    if ($codice === 1644) {
        // errore lanciato da un trigger (SIGNAL), es. "Viaggio completo"
        ResponseHelper::error($e->getMessage(), 409);
    } elseif ($codice === 1062) {
        ResponseHelper::error('Valore già esistente', 409);
    } elseif ($codice === 1406 || $codice === 1451 || $codice === 1452 || $codice === 3819) {
        // testo troppo lungo, chiave esterna o vincolo CHECK non rispettati
        ResponseHelper::error('Dati non validi o collegati ad altri record', 400);
    } else {
        ResponseHelper::error('Errore del database', 500);
    }
} catch (Throwable $e) {
    ResponseHelper::error('Errore interno del server', 500);
}
