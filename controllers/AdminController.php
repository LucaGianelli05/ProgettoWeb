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
}
