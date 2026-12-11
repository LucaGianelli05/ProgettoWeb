<?php
class AdminController
{
    private $repository;
    private $utenti;

    public function __construct($repository, $utenti)
    {
        $this->repository = $repository;
        $this->utenti = $utenti;
    }

    // Verifica che l'utente sia amministratore
    private function verificaAdmin()
    {
        $utente = AuthHelper::utente();

        if ($utente === null) {
            ResponseHelper::error('Accesso richiesto', 401);
            return false;
        }

        if ($utente['ruolo'] !== 'admin') {
            ResponseHelper::error('Permessi insufficienti', 403);
            return false;
        }

        return true;
    }

    // GET /api/admin/dashboard
    public function dashboard()
    {
        if (!$this->verificaAdmin()) {
            return;
        }

        ResponseHelper::json([
            'statistiche' => $this->repository->getStatistiche(),
            'ultimi_viaggi' => $this->repository->getUltimiViaggi()
        ]);
    }

    // GET /api/admin/utenti
    public function utenti()
    {
        if (!$this->verificaAdmin()) {
            return;
        }

        $ricerca = trim($_GET['ricerca'] ?? '');
        $ruolo = $_GET['ruolo'] ?? '';

        if (!in_array($ruolo, ['', 'studente', 'admin'], true)) {
            ResponseHelper::error('Filtro ruolo non valido', 400);
            return;
        }

        $utenti = $this->utenti->getUtentiAdmin($ricerca, $ruolo);

        ResponseHelper::json($utenti);
    }

    // PUT /api/admin/utenti/{id}/stato
    public function aggiornaStato($id)
    {
        if (!$this->verificaAdmin()) {
            return;
        }

        $data = RequestHelper::jsonBody();

        if ($data === null) {
            ResponseHelper::error('Dati non validi', 400);
            return;
        }

        $stato = $data['stato'] ?? null;

        if (!in_array($stato, ['attivo', 'bloccato'], true)) {
            ResponseHelper::error('Stato account non valido', 400);
            return;
        }

        $utenteCorrente = AuthHelper::utente();
        $utenteTarget = $this->utenti->findById($id);

        if ($utenteTarget === null) {
            ResponseHelper::error('Utente non trovato', 404);
            return;
        }

        // Non è possibile modificare il proprio account
        if ((int) $utenteCorrente['id'] === (int) $id) {
            ResponseHelper::error('Non puoi modificare il tuo account', 403);
            return;
        }

        // Gli account amministratore non possono essere modificati
        if ($utenteTarget['ruolo'] === 'admin') {
            ResponseHelper::error('Non puoi modificare un account amministratore', 403);
            return;
        }

        $this->utenti->aggiornaStato($id, $stato);

        ResponseHelper::json([
            'messaggio' => 'Stato account aggiornato',
            'id' => $id,
            'stato' => $stato
        ]);
    }

    // GET /api/admin/viaggi
    public function viaggi() {
        if (!$this->verificaAdmin()) {
            return;
        }

        $ricerca = trim($_GET['ricerca'] ?? '');
        $stato = $_GET['stato'] ?? '';
        $categoria = trim($_GET['categoria'] ?? '');

        if (!in_array($stato, ['', 'attivo', 'annullato', 'nascosto'], true)) {
            ResponseHelper::error('Filtro stato non valido', 400);
            return;
        }

        ResponseHelper::json([
            'statistiche' => $this->repository->getStatisticheViaggiAdmin(),
            'viaggi' => $this->repository->getViaggiAdmin(
                $ricerca,
                $stato,
                $categoria
            )
        ]);
    }

    // PUT /api/admin/viaggi/{id}/stato
    public function aggiornaStatoViaggio($id) {
        if (!$this->verificaAdmin()) {
            return;
        }

        $data = RequestHelper::jsonBody();

        if ($data === null) {
            ResponseHelper::error('Dati non validi', 400);
            return;
        }

        $stato = $data['stato'] ?? null;
        $motivo = trim($data['motivo'] ?? '');

        if (!in_array($stato, ['attivo', 'annullato', 'nascosto'], true)) {
            ResponseHelper::error('Stato del viaggio non valido', 400);
            return;
        }

        // Il motivo è obbligatorio per annullare un viaggio
        if ($stato === 'annullato' && $motivo === '') {
            ResponseHelper::error('Inserisci il motivo dell\'annullamento', 400);
            return;
        }

        if (strlen($motivo) > 200) {
            ResponseHelper::error('Il motivo non può superare 200 caratteri', 400);
            return;
        }

        $viaggio = $this->repository->getViaggioByIdAdmin($id);

        if ($viaggio === null) {
            ResponseHelper::error('Viaggio non trovato', 404);
            return;
        }

        // Il motivo viene conservato solo se il viaggio è annullato
        if ($stato !== 'annullato') {
            $motivo = null;
        }

        $this->repository->aggiornaStatoViaggio(
            $id,
            $stato,
            $motivo
        );

        ResponseHelper::json([
            'messaggio' => 'Stato del viaggio aggiornato',
            'id' => (int) $id,
            'stato' => $stato,
            'motivo_annullamento' => $motivo
        ]);
    }
}
