<?php
class UtenteController
{
    private $repository;
    private $viaggi;

    public function __construct($repository, $viaggi)
    {
        $this->repository = $repository;
        $this->viaggi = $viaggi;
    }

    // GET /api/profilo: dati dell'utente loggato, interessi e viaggi fatti
    public function profilo()
    {
        $idUtente = AuthHelper::idUtente();
        if ($idUtente === null) {
            ResponseHelper::error('Accesso richiesto', 401);
            return;
        }

        $utente = $this->repository->findById($idUtente);
        $utente['interessi'] = $this->repository->getInteressi($idUtente);
        $utente['viaggi_fatti'] = $this->viaggi->getViaggiFatti($idUtente);
        ResponseHelper::json($utente);
    }

    // PUT /api/profilo   body: nome, cognome, corso, anno, bio, interessi (array di id categoria)
    public function aggiornaProfilo()
    {
        $idUtente = AuthHelper::idUtente();
        if ($idUtente === null) {
            ResponseHelper::error('Accesso richiesto', 401);
            return;
        }

        $data = RequestHelper::jsonBody();
        if ($data === null) {
            ResponseHelper::error('Dati del profilo non validi', 400);
            return;
        }

        $nome = RequestHelper::testo($data, 'nome');
        $cognome = RequestHelper::testo($data, 'cognome');
        $corso = RequestHelper::testo($data, 'corso');
        $bio = RequestHelper::testo($data, 'bio');
        $anno = $data['anno'] ?? null;
        $interessi = $data['interessi'] ?? [];

        if ($nome === null || $nome === '' || $cognome === null || $cognome === '') {
            ResponseHelper::error('Inserisci nome e cognome', 400);
            return;
        }
        // Stessi limiti delle colonne del database
        if (strlen($nome) > 60 || strlen($cognome) > 60) {
            ResponseHelper::error('Nome e cognome possono avere al massimo 60 caratteri', 400);
            return;
        }
        if ($corso !== null && strlen($corso) > 120) {
            ResponseHelper::error('Il corso può avere al massimo 120 caratteri', 400);
            return;
        }
        if ($bio !== null && strlen($bio) > 500) {
            ResponseHelper::error('La bio può avere al massimo 500 caratteri', 400);
            return;
        }
        if ($corso === null || $corso === '') {
            $corso = 'Da completare';
        }
        if ($bio === '') {
            $bio = null;
        }
        if ($anno !== null && (!is_int($anno) || $anno < 1 || $anno > 6)) {
            ResponseHelper::error('Anno di corso non valido', 400);
            return;
        }
        if (!is_array($interessi)) {
            ResponseHelper::error('Interessi non validi', 400);
            return;
        }
        foreach ($interessi as $idCategoria) {
            if (!is_int($idCategoria)) {
                ResponseHelper::error('Interessi non validi', 400);
                return;
            }
        }

        $interessi = array_unique($interessi);   // tolgo eventuali doppioni

        $this->repository->updateProfilo($idUtente, $nome, $cognome, $corso, $anno, $bio, $interessi);

        $utente = $this->repository->findById($idUtente);
        $_SESSION['utente'] = $utente;   // nome e cognome aggiornati anche in sessione
        ResponseHelper::json($utente);
    }
}
