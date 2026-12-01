<?php
class UtenteRepository {
    private mysqli $db;

    // Colonne pubbliche: NON includono password_hash.
    private const COLS = 'id, nome, cognome, email, corso, anno, foto, bio, ruolo, stato, data_registrazione';

    public function __construct(mysqli $db) {
        $this->db = $db;
    }

    public function findById(int $id): ?array {
        $stmt = $this->db->prepare('SELECT ' . self::COLS . ' FROM utente WHERE id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $riga = $stmt->get_result()->fetch_assoc();
        $stmt->close();
        return $riga;
    }

    // Include password_hash: serve solo al login, non va mai inviato al client.
    public function findByEmail(string $email): ?array {
        $stmt = $this->db->prepare('SELECT ' . self::COLS . ', password_hash FROM utente WHERE email = ?');
        $stmt->bind_param('s', $email);
        $stmt->execute();
        $riga = $stmt->get_result()->fetch_assoc();
        $stmt->close();
        return $riga;
    }

    public function create(array $d): int {
        $stmt = $this->db->prepare(
            'INSERT INTO utente (nome, cognome, email, password_hash, corso, anno)
             VALUES (?, ?, ?, ?, ?, ?)'
        );
        $stmt->bind_param('sssssi', $d['nome'], $d['cognome'], $d['email'],
                          $d['password_hash'], $d['corso'], $d['anno']);
        $stmt->execute();
        $id = $this->db->insert_id;
        $stmt->close();
        return $id;
    }
}
