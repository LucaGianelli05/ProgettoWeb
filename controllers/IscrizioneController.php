<?php
class IscrizioneController
{
    private $repository;
    private $viaggi;
    private $notifiche;

    public function __construct($repository, $viaggi, $notifiche)
    {
        $this->repository = $repository;
        $this->viaggi = $viaggi;
        $this->notifiche = $notifiche;
    }

    // POST /api/viaggi/{id}/iscrizione
    // Iscrizione libera: subito 'confermata'. Con approvazione: 'in_attesa'.
    public function iscriviti($idViaggio)
    {
        $idUtente = AuthHelper::idUtente();
        if ($idUtente === null) {
            ResponseHelper::error('Accedi per partecipare', 401);
            return;
        }
        if (AuthHelper::utente()['ruolo'] === 'admin') {
            ResponseHelper::error('Gli amministratori non partecipano ai viaggi', 403);
            return;
        }

        $viaggio = $this->viaggi->getById($idViaggio);
        if ($viaggio === null || $viaggio['stato'] !== 'attivo') {
            ResponseHelper::error('Viaggio non trovato', 404);
            return;
        }
        if ($viaggio['scadenza_iscrizioni'] < date('Y-m-d')) {
            ResponseHelper::error('Le iscrizioni a questo viaggio sono chiuse', 400);
            return;
        }

        $nuovoStato = 'in_attesa';
        if ($viaggio['tipo_iscrizione'] === 'libera') {
            $nuovoStato = 'confermata';
        }

        $iscrizione = $this->repository->getIscrizione($idUtente, $idViaggio);
        if ($iscrizione === null) {
            $this->repository->inserisci($idUtente, $idViaggio, $nuovoStato);
        } elseif ($iscrizione['stato'] === 'annullata') {
            // era uscito dal viaggio e vuole rientrare: la riga esiste gia', quindi UPDATE
            $this->repository->aggiornaStato($idUtente, $idViaggio, $nuovoStato);
        } elseif ($iscrizione['stato'] === 'confermata' || $iscrizione['stato'] === 'in_attesa') {
            ResponseHelper::error('Sei già iscritto a questo viaggio', 409);
            return;
        } else {
            // rifiutata o rimossa dall'organizzatore
            ResponseHelper::error('Non puoi più iscriverti a questo viaggio', 409);
            return;
        }
        // Se il viaggio e' pieno il trigger lancia "Viaggio completo" e index.php risponde 409.

        // Avvisiamo l'organizzatore, es: Nuova iscrizione al viaggio "Weekend a Roma": Marco Rossi
        $utente = AuthHelper::utente();
        $testo = 'Nuova iscrizione al viaggio "';
        if ($nuovoStato === 'in_attesa') {
            $testo = 'Nuova richiesta per il viaggio "';
        }
        $testo = $testo . $viaggio['titolo'] . '": ' . $utente['nome'] . ' ' . $utente['cognome'];
        $this->notifiche->crea($viaggio['id_organizzatore'], $idViaggio, 'nuova_iscrizione', $testo);

        ResponseHelper::json(['stato' => $nuovoStato], 201);
    }

    // DELETE /api/viaggi/{id}/iscrizione: esci dal viaggio o ritira la richiesta
    public function esci($idViaggio)
    {
        $idUtente = AuthHelper::idUtente();
        if ($idUtente === null) {
            ResponseHelper::error('Accesso richiesto', 401);
            return;
        }

        $viaggio = $this->viaggi->getById($idViaggio);
        $iscrizione = $this->repository->getIscrizione($idUtente, $idViaggio);
        if ($viaggio === null || $iscrizione === null) {
            ResponseHelper::error('Iscrizione non trovata', 404);
            return;
        }
        if ((int) $viaggio['id_organizzatore'] === $idUtente) {
            ResponseHelper::error("L'organizzatore non può uscire dal proprio viaggio", 403);
            return;
        }
        if ($iscrizione['stato'] !== 'confermata' && $iscrizione['stato'] !== 'in_attesa') {
            ResponseHelper::error('Non risulti iscritto a questo viaggio', 409);
            return;
        }
        if ($iscrizione['stato'] === 'confermata' && $viaggio['data_limite_uscita'] < date('Y-m-d')) {
            ResponseHelper::error('Non è più possibile uscire da questo viaggio', 400);
            return;
        }

        // Non cancelliamo la riga: la segniamo come annullata (resta lo storico).
        $this->repository->aggiornaStato($idUtente, $idViaggio, 'annullata');
        ResponseHelper::noContent();
    }

    // PUT /api/viaggi/{id}/iscrizioni/{idUtente}   body: {"azione": "accetta"} oppure "rifiuta"
    // Solo l'organizzatore puo' decidere sulle richieste in attesa.
    public function decidi($idViaggio, $idPartecipante)
    {
        $idUtente = AuthHelper::idUtente();
        if ($idUtente === null) {
            ResponseHelper::error('Accesso richiesto', 401);
            return;
        }

        $viaggio = $this->viaggi->getById($idViaggio);
        if ($viaggio === null) {
            ResponseHelper::error('Viaggio non trovato', 404);
            return;
        }
        if ((int) $viaggio['id_organizzatore'] !== $idUtente) {
            ResponseHelper::error("Solo l'organizzatore può gestire le richieste", 403);
            return;
        }

        $data = RequestHelper::jsonBody();
        $azione = null;
        if ($data !== null) {
            $azione = RequestHelper::testo($data, 'azione');
        }
        if ($azione !== 'accetta' && $azione !== 'rifiuta') {
            ResponseHelper::error('Azione non valida', 400);
            return;
        }

        $iscrizione = $this->repository->getIscrizione($idPartecipante, $idViaggio);
        if ($iscrizione === null || $iscrizione['stato'] !== 'in_attesa') {
            ResponseHelper::error('Richiesta non trovata', 404);
            return;
        }

        $nuovoStato = 'rifiutata';
        if ($azione === 'accetta') {
            $nuovoStato = 'confermata';   // se il viaggio e' pieno il trigger risponde 409
        }
        $this->repository->aggiornaStato($idPartecipante, $idViaggio, $nuovoStato);
        ResponseHelper::json(['stato' => $nuovoStato]);
    }
}
