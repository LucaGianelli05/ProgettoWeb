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


    // Recupera tutti i viaggi per la schermata amministrativa
    public function getViaggiAdmin($ricerca = '', $stato = '', $categoria = '')
    {
        $sql = "
            SELECT
                v.id,
                v.titolo,
                v.destinazione,
                v.paese,
                v.data_inizio,
                v.data_fine,
                v.budget_indicativo,
                v.min_partecipanti,
                v.max_partecipanti,
                v.stato,
                v.data_creazione,

                u.nome AS nome_organizzatore,
                u.cognome AS cognome_organizzatore,

                COUNT(DISTINCT CASE
                    WHEN i.stato = 'confermata' THEN i.id_utente
                END) AS occupati,

                GROUP_CONCAT(
                    DISTINCT c.nome
                    ORDER BY c.nome
                    SEPARATOR ', '
                ) AS categorie

            FROM viaggio v

            INNER JOIN utente u
                ON v.id_organizzatore = u.id

            LEFT JOIN iscrizione i
                ON i.id_viaggio = v.id

            LEFT JOIN viaggio_categoria vc
                ON vc.id_viaggio = v.id

            LEFT JOIN categoria c
                ON c.id = vc.id_categoria

            WHERE
                (
                    ? = ''
                    OR v.titolo LIKE ?
                    OR v.destinazione LIKE ?
                    OR v.paese LIKE ?
                    OR u.nome LIKE ?
                    OR u.cognome LIKE ?
                )

                AND (? = '' OR v.stato = ?)

                AND (
                    ? = ''
                    OR EXISTS (
                        SELECT 1
                        FROM viaggio_categoria vc2
                        INNER JOIN categoria c2
                            ON c2.id = vc2.id_categoria
                        WHERE vc2.id_viaggio = v.id
                          AND c2.nome = ?
                    )
                )

            GROUP BY v.id, u.id
            ORDER BY v.data_creazione DESC
        ";

        $stmt = $this->db->prepare($sql);

        $termine = '%' . $ricerca . '%';

        $stmt->bind_param(
            'ssssssssss',
            $ricerca,
            $termine,
            $termine,
            $termine,
            $termine,
            $termine,
            $stato,
            $stato,
            $categoria,
            $categoria
        );

        $stmt->execute();

        $viaggi = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

        $stmt->close();

        return $viaggi;
    }

    // Statistiche per la schermata di gestione viaggi
    public function getStatisticheViaggiAdmin()
    {
        $sql = "
            SELECT
                COUNT(*) AS totale,

                SUM(stato = 'attivo') AS attivi,

                SUM(stato = 'annullato') AS annullati,

                SUM(stato = 'nascosto') AS nascosti

            FROM viaggio
        ";

        $result = $this->db->query($sql);

        return $result->fetch_assoc();
    }

    // Recupera un viaggio per verificarne l'esistenza
    public function getViaggioByIdAdmin($id){
        $stmt = $this->db->prepare(
            'SELECT id, stato FROM viaggio WHERE id = ?'
        );

        $stmt->bind_param('i', $id);
        $stmt->execute();

        $viaggio = $stmt->get_result()->fetch_assoc();

        $stmt->close();

        return $viaggio ?: null;
    }

    // Aggiorna lo stato di un viaggio
    public function aggiornaStatoViaggio($id, $stato, $motivo = null){
        $stmt = $this->db->prepare(
            'UPDATE viaggio
            SET stato = ?, motivo_annullamento = ?
            WHERE id = ?'
        );

        $stmt->bind_param('ssi', $stato, $motivo, $id);

        $stmt->execute();
        $stmt->close();
    } 
}
