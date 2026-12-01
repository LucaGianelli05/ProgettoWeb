<?php
class ViaggioRepository {
    private mysqli $db;

    // Whitelist: il valore di ORDER BY non arriva mai direttamente dal client.
    private const ORDINAMENTI = [
        'data'   => 'v.data_inizio ASC',
        'prezzo' => 'v.budget_indicativo ASC',
        'posti'  => 'posti_liberi DESC',
    ];

    public function __construct(mysqli $db) {
        $this->db = $db;
    }

    // L'organizzatore e' sempre un'iscrizione 'confermata' (trigger trg_viaggio_ai),
    // quindi ogni viaggio ha almeno una riga e il FROM con virgole non perde viaggi.
    private function selectSql(): string {
        return "SELECT v.id, v.titolo, v.destinazione, v.descrizione,
                       v.data_inizio, v.data_fine, v.budget_indicativo,
                       v.mezzo_trasporto, v.alloggio,
                       v.min_partecipanti, v.max_partecipanti,
                       v.scadenza_iscrizioni, v.data_limite_uscita,
                       v.tipo_iscrizione, v.foto_copertina, v.stato,
                       v.id_organizzatore,
                       u.nome AS nome_organizzatore, u.cognome AS cognome_organizzatore,
                       COUNT(i.id_utente) AS occupati,
                       v.max_partecipanti - COUNT(i.id_utente) AS posti_liberi,
                       (SELECT GROUP_CONCAT(c.nome ORDER BY c.nome SEPARATOR ', ')
                          FROM viaggio_categoria vc, categoria c
                         WHERE vc.id_viaggio = v.id AND vc.id_categoria = c.id) AS categorie
                FROM viaggio v, utente u, iscrizione i
                WHERE v.id_organizzatore = u.id
                  AND i.id_viaggio = v.id
                  AND i.stato = 'confermata'";
    }

    private function groupSql(): string {
        return ' GROUP BY v.id, u.id';
    }

    // DECIMAL arriva come stringa ("90.00"): lo convertiamo in numero per il JSON.
    private function normalizza(array $riga): array {
        $riga['budget_indicativo'] = (float)$riga['budget_indicativo'];
        return $riga;
    }

    // Elenco pubblico con filtri. Chiavi di $f (tutte opzionali):
    // q, destinazione, data_da, data_a, budget_max, tipo, categoria,
    // aperti (bool), posti_liberi (bool), ordina, limite, offset
    public function search(array $f): array {
        $sql = $this->selectSql() . " AND v.stato = 'attivo'";
        $types = '';
        $params = [];

        if (!empty($f['aperti'])) {
            $sql .= ' AND v.scadenza_iscrizioni >= CURDATE()';
        }
        if (isset($f['q'])) {
            $like = '%' . $f['q'] . '%';
            $sql .= ' AND (v.titolo LIKE ? OR v.destinazione LIKE ?)';
            $types .= 'ss';
            array_push($params, $like, $like);
        }
        if (isset($f['destinazione'])) {
            $sql .= ' AND v.destinazione LIKE ?';
            $types .= 's';
            $params[] = '%' . $f['destinazione'] . '%';
        }
        if (isset($f['data_da'])) {
            $sql .= ' AND v.data_inizio >= ?';
            $types .= 's';
            $params[] = $f['data_da'];
        }
        if (isset($f['data_a'])) {
            $sql .= ' AND v.data_inizio <= ?';
            $types .= 's';
            $params[] = $f['data_a'];
        }
        if (isset($f['budget_max'])) {
            $sql .= ' AND v.budget_indicativo <= ?';
            $types .= 'd';
            $params[] = $f['budget_max'];
        }
        if (isset($f['tipo'])) {
            $sql .= ' AND v.tipo_iscrizione = ?';
            $types .= 's';
            $params[] = $f['tipo'];
        }
        if (isset($f['categoria'])) {
            $sql .= ' AND EXISTS (SELECT 1 FROM viaggio_categoria vc2
                                   WHERE vc2.id_viaggio = v.id AND vc2.id_categoria = ?)';
            $types .= 'i';
            $params[] = $f['categoria'];
        }

        $sql .= $this->groupSql();
        if (!empty($f['posti_liberi'])) {
            $sql .= ' HAVING posti_liberi > 0';
        }
        $sql .= ' ORDER BY ' . self::ORDINAMENTI[$f['ordina'] ?? 'data'] . ', v.id';
        $sql .= ' LIMIT ? OFFSET ?';
        $types .= 'ii';
        $params[] = $f['limite'] ?? 20;
        $params[] = $f['offset'] ?? 0;

        $stmt = $this->db->prepare($sql);
        $stmt->bind_param($types, ...$params);
        $stmt->execute();
        $righe = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $stmt->close();
        return array_map([$this, 'normalizza'], $righe);
    }

    // Un viaggio (qualsiasi stato) oppure null.
    public function getById(int $id): ?array {
        $stmt = $this->db->prepare($this->selectSql() . ' AND v.id = ?' . $this->groupSql());
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $riga = $stmt->get_result()->fetch_assoc();
        $stmt->close();
        return $riga === null ? null : $this->normalizza($riga);
    }

    public function getPartecipanti(int $idViaggio): array {
        $stmt = $this->db->prepare(
            "SELECT u.id, u.nome, u.cognome, u.corso, u.foto
             FROM iscrizione i, utente u
             WHERE i.id_utente = u.id
               AND i.id_viaggio = ?
               AND i.stato = 'confermata'
             ORDER BY i.data_richiesta"
        );
        $stmt->bind_param('i', $idViaggio);
        $stmt->execute();
        $righe = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $stmt->close();
        return $righe;
    }

    // Iscrizione di un utente a un viaggio (null se non esiste).
    public function getIscrizione(int $idUtente, int $idViaggio): ?array {
        $stmt = $this->db->prepare(
            'SELECT stato, messaggio, data_richiesta
             FROM iscrizione
             WHERE id_utente = ? AND id_viaggio = ?'
        );
        $stmt->bind_param('ii', $idUtente, $idViaggio);
        $stmt->execute();
        $riga = $stmt->get_result()->fetch_assoc();
        $stmt->close();
        return $riga;
    }
}
