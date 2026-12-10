<?php
class IscrizioneRepository
{
    private $db;

    public function __construct($db)
    {
        $this->db = $db;
    }

    // Iscrizione di un utente a un viaggio, oppure null se non esiste.
    public function getIscrizione($idUtente, $idViaggio)
    {
        $stmt = $this->db->prepare(
            'SELECT stato, data_richiesta
             FROM iscrizione
             WHERE id_utente = ? AND id_viaggio = ?'
        );
        $stmt->bind_param('ii', $idUtente, $idViaggio);
        $stmt->execute();
        $iscrizione = $stmt->get_result()->fetch_assoc();
        $stmt->close();
        return $iscrizione;
    }

    // Partecipanti confermati di un viaggio (organizzatore compreso).
    public function getPartecipanti($idViaggio)
    {
        return $this->getUtentiPerStato($idViaggio, 'confermata');
    }

    // Richieste ancora da valutare (solo per i viaggi con approvazione).
    public function getRichieste($idViaggio)
    {
        return $this->getUtentiPerStato($idViaggio, 'in_attesa');
    }

    private function getUtentiPerStato($idViaggio, $stato)
    {
        $stmt = $this->db->prepare(
            'SELECT u.id, u.nome, u.cognome, u.corso
             FROM iscrizione i, utente u
             WHERE i.id_utente = u.id
               AND i.id_viaggio = ?
               AND i.stato = ?
             ORDER BY i.data_richiesta'
        );
        $stmt->bind_param('is', $idViaggio, $stato);
        $stmt->execute();
        $utenti = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $stmt->close();
        return $utenti;
    }

    // Nuova iscrizione. Se il viaggio e' pieno il trigger blocca l'INSERT ("Viaggio completo").
    public function inserisci($idUtente, $idViaggio, $stato)
    {
        // data_decisione: valorizzata solo se l'iscrizione e' gia' confermata
        $dataDecisione = null;
        if ($stato === 'confermata') {
            $dataDecisione = date('Y-m-d H:i:s');
        }
        $stmt = $this->db->prepare(
            'INSERT INTO iscrizione (id_utente, id_viaggio, stato, data_decisione) VALUES (?, ?, ?, ?)'
        );
        $stmt->bind_param('iiss', $idUtente, $idViaggio, $stato, $dataDecisione);
        $stmt->execute();
        $stmt->close();
    }

    // Cambia lo stato di un'iscrizione esistente (riscrizione, uscita, accetta, rifiuta).
    // La chiave e' (utente, viaggio): per riscriversi serve un UPDATE, non un nuovo INSERT.
    public function aggiornaStato($idUtente, $idViaggio, $stato)
    {
        $dataDecisione = null;
        if ($stato !== 'in_attesa') {
            $dataDecisione = date('Y-m-d H:i:s');
        }
        $stmt = $this->db->prepare(
            'UPDATE iscrizione
             SET stato = ?, data_decisione = ?
             WHERE id_utente = ? AND id_viaggio = ?'
        );
        $stmt->bind_param('ssii', $stato, $dataDecisione, $idUtente, $idViaggio);
        $stmt->execute();
        $stmt->close();
    }
}
