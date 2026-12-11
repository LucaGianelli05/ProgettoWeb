<?php
class UtenteRepository
{
    private $db;

    public function __construct($db)
    {
        $this->db = $db;
    }

    // Include l'hash della password: serve solo al login e va tolto prima di rispondere.
    public function findByEmail($email)
    {
        $stmt = $this->db->prepare(
            'SELECT id, nome, cognome, email, password_hash, corso, anno, bio, ruolo, stato
             FROM utente
             WHERE email = ?'
        );
        $stmt->bind_param('s', $email);
        $stmt->execute();
        $utente = $stmt->get_result()->fetch_assoc();
        $stmt->close();
        return $utente;
    }

    public function findById($id)
    {
        $stmt = $this->db->prepare(
            'SELECT id, nome, cognome, email, corso, anno, bio, ruolo, stato
             FROM utente
             WHERE id = ?'
        );
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $utente = $stmt->get_result()->fetch_assoc();
        $stmt->close();
        return $utente;
    }

    // $passwordHash arriva gia' cifrato con password_hash() dal controller.
    public function create($nome, $cognome, $email, $passwordHash)
    {
        $corso = 'Da completare';   // la colonna e' obbligatoria: l'utente lo cambia dal profilo
        $stmt = $this->db->prepare(
            'INSERT INTO utente (nome, cognome, email, password_hash, corso) VALUES (?, ?, ?, ?, ?)'
        );
        $stmt->bind_param('sssss', $nome, $cognome, $email, $passwordHash, $corso);
        $stmt->execute();
        $id = $stmt->insert_id;
        $stmt->close();
        return $id;
    }

    // Interessi dell'utente: sono le categorie collegate in utente_categoria.
    public function getInteressi($idUtente)
    {
        $stmt = $this->db->prepare(
            'SELECT c.id, c.nome
             FROM utente_categoria uc, categoria c
             WHERE uc.id_categoria = c.id
               AND uc.id_utente = ?
             ORDER BY c.nome'
        );
        $stmt->bind_param('i', $idUtente);
        $stmt->execute();
        $interessi = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $stmt->close();
        return $interessi;
    }

    // Aggiorna i dati del profilo e sostituisce gli interessi, tutto in una transazione.
    // $anno puo' essere null; $interessi e' un array di id di categoria.
    public function updateProfilo($id, $nome, $cognome, $corso, $anno, $bio, $interessi)
    {
        $this->db->begin_transaction();
        try {
            $stmt = $this->db->prepare(
                'UPDATE utente SET nome = ?, cognome = ?, corso = ?, anno = ?, bio = ? WHERE id = ?'
            );
            $stmt->bind_param('sssisi', $nome, $cognome, $corso, $anno, $bio, $id);
            $stmt->execute();
            $stmt->close();

            // Prima cancello tutti gli interessi, poi inserisco quelli nuovi.
            $stmt = $this->db->prepare('DELETE FROM utente_categoria WHERE id_utente = ?');
            $stmt->bind_param('i', $id);
            $stmt->execute();
            $stmt->close();

            $stmt = $this->db->prepare('INSERT INTO utente_categoria (id_utente, id_categoria) VALUES (?, ?)');
            foreach ($interessi as $idCategoria) {
                $stmt->bind_param('ii', $id, $idCategoria);
                $stmt->execute();
            }
            $stmt->close();

            $this->db->commit();
        } catch (Exception $e) {
            $this->db->rollback();
            throw $e;
        }
    }


    // Recupera gli utenti per la schermata amministrativa
    public function getUtentiAdmin($ricerca = '', $ruolo = '')
    {
        $sql = "
            SELECT
                id,
                nome,
                cognome,
                email,
                corso,
                anno,
                ruolo,
                stato
            FROM utente
            WHERE (
                ? = ''
                OR nome LIKE ?
                OR cognome LIKE ?
                OR email LIKE ?
            )
            AND (? = '' OR ruolo = ?)
            ORDER BY cognome ASC, nome ASC
        ";

        $stmt = $this->db->prepare($sql);

        $termine = '%' . $ricerca . '%';

        $stmt->bind_param(
            'ssssss',
            $ricerca,
            $termine,
            $termine,
            $termine,
            $ruolo,
            $ruolo
        );

        $stmt->execute();

        $utenti = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

        $stmt->close();

        return $utenti;
    }

    // Aggiorna lo stato di un account
    public function aggiornaStato($id, $stato)
    {
        $stmt = $this->db->prepare(
            'UPDATE utente SET stato = ? WHERE id = ?'
        );

        $stmt->bind_param('si', $stato, $id);
        $stmt->execute();

        $stmt->close();
    }
}
