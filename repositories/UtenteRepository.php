<?php
class UtenteRepository
{
    private $db;

    public function __construct($db)
    {
        $this->db = $db;
    }

    // Include l'hash: serve solo al login, va tolto prima di rispondere.
    public function findByEmail($email)
    {
        $stmt = $this->db->prepare(
            'SELECT id, nome, cognome, email, password_hash, corso, anno, foto, bio, ruolo, stato
             FROM utente
             WHERE email = ?');
        $stmt->bind_param('s', $email);
        $stmt->execute();
        $utente = $stmt->get_result()->fetch_assoc();
        $stmt->close();
        return $utente ?: null;
    }

    public function findById($id)
    {
        $stmt = $this->db->prepare(
            'SELECT id, nome, cognome, email, corso, anno, foto, bio, ruolo, stato
             FROM utente
             WHERE id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $utente = $stmt->get_result()->fetch_assoc();
        $stmt->close();
        return $utente ?: null;
    }

    public function create($nome, $cognome, $email, $passwordHash, $corso = 'Da completare')
    {
        $stmt = $this->db->prepare(
            'INSERT INTO utente (nome, cognome, email, password_hash, corso) VALUES (?, ?, ?, ?, ?)'
        );
        $stmt->bind_param('sssss', $nome, $cognome, $email, $passwordHash, $corso);
        $stmt->execute();
        $id = $stmt->insert_id;
        $stmt->close();
        return $id;
    }
}   