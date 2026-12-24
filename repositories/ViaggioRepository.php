<?php
class ViaggioRepository
{
    private $db;

    public function __construct($db)
    {
        $this->db = $db;
    }

    // Sottoquery che restituisce i nomi delle categorie di un viaggio, es. "Città, Cultura".
    private function categorieSql()
    {
        return "(SELECT GROUP_CONCAT(c.nome ORDER BY c.nome SEPARATOR ', ')
                   FROM viaggio_categoria vc, categoria c
                  WHERE vc.id_viaggio = v.id AND vc.id_categoria = c.id) AS categorie";
    }

    // Parte principale della query sui viaggi.
    // L'organizzatore e' sempre iscritto come 'confermata' (trigger trg_viaggio_ai),
    // quindi ogni viaggio ha almeno una riga in iscrizione e non viene perso.
    private function selectSql()
    {
        return "SELECT v.id, v.titolo, v.destinazione, v.paese, v.descrizione, v.programma,
                       v.data_inizio, v.data_fine, v.budget_indicativo,
                       v.mezzo_trasporto, v.alloggio,
                       v.min_partecipanti, v.max_partecipanti,
                       v.scadenza_iscrizioni, v.data_limite_uscita,
                       v.tipo_iscrizione, v.foto_copertina, v.stato, v.motivo_annullamento,
                       v.id_organizzatore,
                       u.nome AS nome_organizzatore, u.cognome AS cognome_organizzatore,
                       COUNT(i.id_utente) AS occupati,
                       " . $this->categorieSql() . "
                FROM viaggio v, utente u, iscrizione i
                WHERE v.id_organizzatore = u.id
                  AND i.id_viaggio = v.id
                  AND i.stato = 'confermata'";
    }

    private function groupSql()
    {
        return ' GROUP BY v.id, u.id';
    }

    // Viaggi visibili in Esplora: attivi e con le iscrizioni ancora aperte.
    // I filtri (ricerca, categoria) li applica Vue con una computed.
    public function getAll()
    {
        $sql = $this->selectSql()
             . " AND v.stato = 'attivo' AND v.scadenza_iscrizioni >= CURDATE()"
             . $this->groupSql()
             . ' ORDER BY v.data_inizio';
        $result = $this->db->query($sql);
        return $result->fetch_all(MYSQLI_ASSOC);
    }

    // Un viaggio (in qualsiasi stato) oppure null.
    public function getById($id)
    {
        $stmt = $this->db->prepare($this->selectSql() . ' AND v.id = ?' . $this->groupSql());
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $viaggio = $stmt->get_result()->fetch_assoc();
        $stmt->close();
        return $viaggio;
    }

    // Inserisce il viaggio e la sua categoria nella stessa transazione.
    // Restituisce l'id del nuovo viaggio.
    public function create($data)
    {
        $this->db->begin_transaction();
        try {
            $stmt = $this->db->prepare(
                'INSERT INTO viaggio (id_organizzatore, titolo, destinazione, paese, data_inizio, data_fine,
                                      descrizione, programma, budget_indicativo, mezzo_trasporto, alloggio,
                                      min_partecipanti, max_partecipanti, scadenza_iscrizioni,
                                      data_limite_uscita, tipo_iscrizione, foto_copertina)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->bind_param(
                'isssssssdssiissss',
                $data['id_organizzatore'], $data['titolo'], $data['destinazione'], $data['paese'],
                $data['data_inizio'], $data['data_fine'], $data['descrizione'], $data['programma'],
                $data['budget_indicativo'], $data['mezzo_trasporto'], $data['alloggio'],
                $data['min_partecipanti'], $data['max_partecipanti'], $data['scadenza_iscrizioni'],
                $data['data_limite_uscita'], $data['tipo_iscrizione'], $data['foto_copertina']
            );
            $stmt->execute();
            $id = $stmt->insert_id;
            $stmt->close();

            $stmt = $this->db->prepare('INSERT INTO viaggio_categoria (id_viaggio, id_categoria) VALUES (?, ?)');
            $stmt->bind_param('ii', $id, $data['categoria']);
            $stmt->execute();
            $stmt->close();

            $this->db->commit();
            return $id;
        } catch (Exception $e) {
            $this->db->rollback();   // annulla anche l'INSERT del viaggio
            throw $e;                // l'errore lo gestisce index.php
        }
    }

    // Viaggi a cui l'utente partecipa (o ha chiesto di partecipare), esclusi quelli che organizza.
    public function getViaggiPartecipo($idUtente)
    {
        $stmt = $this->db->prepare(
            "SELECT v.id, v.titolo, v.destinazione, v.paese, v.data_inizio, v.data_fine,
                    v.stato, v.motivo_annullamento, v.foto_copertina, i.stato AS stato_iscrizione,
                    " . $this->categorieSql() . "
             FROM iscrizione i, viaggio v
             WHERE i.id_viaggio = v.id
               AND i.id_utente = ?
               AND v.id_organizzatore <> ?
             ORDER BY v.data_inizio"
        );
        $stmt->bind_param('ii', $idUtente, $idUtente);
        $stmt->execute();
        $viaggi = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $stmt->close();
        return $viaggi;
    }

    // Viaggi organizzati dall'utente, con il numero di richieste ancora da valutare.
    public function getViaggiOrganizzo($idUtente)
    {
        $stmt = $this->db->prepare(
            "SELECT v.id, v.titolo, v.destinazione, v.paese, v.data_inizio, v.data_fine,
                    v.stato, v.motivo_annullamento, v.foto_copertina,
                    (SELECT COUNT(*) FROM iscrizione p
                      WHERE p.id_viaggio = v.id AND p.stato = 'confermata'
                        AND p.id_utente <> v.id_organizzatore) AS partecipanti,
                    (SELECT COUNT(*) FROM iscrizione r
                      WHERE r.id_viaggio = v.id AND r.stato = 'in_attesa') AS richieste_in_attesa,
                    " . $this->categorieSql() . "
             FROM viaggio v
             WHERE v.id_organizzatore = ?
             ORDER BY v.data_inizio"
        );
        $stmt->bind_param('i', $idUtente);
        $stmt->execute();
        $viaggi = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $stmt->close();
        return $viaggi;
    }

    // Viaggi gia' conclusi a cui l'utente ha partecipato (per il profilo).
    public function getViaggiFatti($idUtente)
    {
        $stmt = $this->db->prepare(
            "SELECT v.id, v.destinazione, v.paese, v.data_inizio, v.data_fine
             FROM iscrizione i, viaggio v
             WHERE i.id_viaggio = v.id
               AND i.id_utente = ?
               AND i.stato = 'confermata'
               AND v.stato = 'attivo'
               AND v.data_fine < CURDATE()
             ORDER BY v.data_fine DESC"
        );
        $stmt->bind_param('i', $idUtente);
        $stmt->execute();
        $viaggi = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $stmt->close();
        return $viaggi;
    }

    // Annulla un viaggio e avvisa con una notifica chi partecipa o ha chiesto di partecipare.
    // $idEscluso: chi ha annullato non riceve la notifica (0 = avvisa tutti).
    // Viaggio e notifiche vanno salvati insieme: usiamo una transazione.
    public function annulla($id, $motivo, $idEscluso)
    {
        $this->db->begin_transaction();
        try {
            $stmt = $this->db->prepare(
                "UPDATE viaggio SET stato = 'annullato', motivo_annullamento = ? WHERE id = ?"
            );
            $stmt->bind_param('si', $motivo, $id);
            $stmt->execute();
            $stmt->close();

            // Testo della notifica, es: Il viaggio "Weekend a Roma" è stato annullato: maltempo
            $stmt = $this->db->prepare('SELECT titolo FROM viaggio WHERE id = ?');
            $stmt->bind_param('i', $id);
            $stmt->execute();
            $viaggio = $stmt->get_result()->fetch_assoc();
            $stmt->close();
            $testo = 'Il viaggio "' . $viaggio['titolo'] . '" è stato annullato: ' . $motivo;
            $testo = mb_substr($testo, 0, 255);   // la colonna testo e' lunga al massimo 255 caratteri

            // Una notifica per ogni iscritto confermato o in attesa (INSERT ... SELECT)
            $stmt = $this->db->prepare(
                "INSERT INTO notifica (id_utente, id_viaggio, tipo, testo)
                 SELECT i.id_utente, i.id_viaggio, 'viaggio_annullato', ?
                 FROM iscrizione i
                 WHERE i.id_viaggio = ?
                   AND i.stato IN ('confermata', 'in_attesa')
                   AND i.id_utente <> ?"
            );
            $stmt->bind_param('sii', $testo, $id, $idEscluso);
            $stmt->execute();
            $stmt->close();

            $this->db->commit();
        } catch (Exception $e) {
            $this->db->rollback();
            throw $e;
        }
    }

    // Non abbiamo un cron: questo metodo viene chiamato a ogni richiesta da api/index.php.
    // Annulla i viaggi con le iscrizioni chiuse che non hanno raggiunto il minimo di partecipanti.
    public function annullaSottoMinimo()
    {
        $result = $this->db->query(
            "SELECT v.id
             FROM viaggio v
             WHERE v.stato = 'attivo'
               AND v.scadenza_iscrizioni < CURDATE()
               AND (SELECT COUNT(*) FROM iscrizione i
                     WHERE i.id_viaggio = v.id AND i.stato = 'confermata') < v.min_partecipanti"
        );
        $viaggi = $result->fetch_all(MYSQLI_ASSOC);

        foreach ($viaggi as $viaggio) {
            $this->annulla((int) $viaggio['id'], 'Numero minimo di partecipanti non raggiunto', 0);
        }
    }
}