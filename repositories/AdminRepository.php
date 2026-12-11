<?php
class AdminRepository
{
    private $db;

    public function __construct($db)
    {
        $this->db = $db;
    }

    // Statistiche generali della piattaforma
    public function getStatistiche()
    {
        $sql = "
            SELECT
                (SELECT COUNT(*)
                 FROM utente) AS utenti_registrati,

                (SELECT COUNT(*)
                 FROM viaggio
                 WHERE stato = 'attivo'
                   AND data_fine >= CURDATE()) AS viaggi_attivi,

                (SELECT COUNT(*)
                 FROM iscrizione
                 WHERE stato = 'confermata') AS iscrizioni_confermate,

                (SELECT COUNT(*)
                 FROM segnalazione
                 WHERE stato IN ('aperta', 'in_esame')) AS segnalazioni_aperte
        ";

        $result = $this->db->query($sql);
        return $result->fetch_assoc();
    }

    // Ultimi 5 viaggi creati
    public function getUltimiViaggi()
    {
        $sql = "
            SELECT
                v.id,
                v.titolo,
                v.destinazione,
                v.paese,
                v.data_inizio,
                v.data_fine,
                v.stato,
                v.tipo_iscrizione,
                v.data_creazione,

                u.nome AS nome_organizzatore,
                u.cognome AS cognome_organizzatore,

                (SELECT COUNT(*)
                 FROM iscrizione i
                 WHERE i.id_viaggio = v.id
                   AND i.stato = 'confermata') AS partecipanti

            FROM viaggio v
            INNER JOIN utente u
                ON v.id_organizzatore = u.id

            ORDER BY v.data_creazione DESC
            LIMIT 5
        ";

        $result = $this->db->query($sql);
        return $result->fetch_all(MYSQLI_ASSOC);
    }
}
