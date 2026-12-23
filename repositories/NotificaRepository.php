<?php
class NotificaRepository
{
    private $db;

    public function __construct($db)
    {
        $this->db = $db;
    }

    // Ultime 20 notifiche dell'utente, dalla piu' recente.
    public function getByUtente($idUtente)
    {
        $stmt = $this->db->prepare(
            'SELECT id, id_viaggio, tipo, testo, letta, data_creazione
             FROM notifica
             WHERE id_utente = ?
             ORDER BY data_creazione DESC, id DESC
             LIMIT 20'
        );
        $stmt->bind_param('i', $idUtente);
        $stmt->execute();
        $notifiche = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $stmt->close();
        return $notifiche;
    }

    // Crea una notifica per un utente.
    public function crea($idUtente, $idViaggio, $tipo, $testo)
    {
        $testo = mb_substr($testo, 0, 255);   // la colonna testo e' lunga al massimo 255 caratteri
        $stmt = $this->db->prepare(
            'INSERT INTO notifica (id_utente, id_viaggio, tipo, testo) VALUES (?, ?, ?, ?)'
        );
        $stmt->bind_param('iiss', $idUtente, $idViaggio, $tipo, $testo);
        $stmt->execute();
        $stmt->close();
    }

    // Segna come lette tutte le notifiche dell'utente (quando apre la campanella).
    public function segnaTutteLette($idUtente)
    {
        $stmt = $this->db->prepare('UPDATE notifica SET letta = TRUE WHERE id_utente = ? AND letta = FALSE');
        $stmt->bind_param('i', $idUtente);
        $stmt->execute();
        $stmt->close();
    }
}
