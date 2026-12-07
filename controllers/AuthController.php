<?php
class AuthController
{
    private $repository;

    public function __construct($repository)
    {
        $this->repository = $repository;
    }

    // POST /api/auth/register
    public function register()
    {
        $data = RequestHelper::jsonBody();
        if ($data === null) {
            ResponseHelper::error('Dati di registrazione non validi', 400);
            return;
        }

        $nome = RequestHelper::testo($data, 'nome');
        $cognome = RequestHelper::testo($data, 'cognome');
        $email = RequestHelper::testo($data, 'email');
        $password = isset($data['password']) && is_string($data['password']) ? $data['password'] : null;
        $accettaRegole = isset($data['accettaRegole']) && $data['accettaRegole'] === true;

        // Stesse regole del client: PHP ricontrolla tutto, il client si puo' aggirare.
        $errori = [];
        if ($nome === null || $nome === '') {
            $errori['nome'] = 'Inserisci il tuo nome.';
        } elseif (mb_strlen($nome) > 60) {
            $errori['nome'] = 'Il nome può avere al massimo 60 caratteri.';
        }
        if ($cognome === null || $cognome === '') {
            $errori['cognome'] = 'Inserisci il tuo cognome.';
        } elseif (mb_strlen($cognome) > 60) {
            $errori['cognome'] = 'Il cognome può avere al massimo 60 caratteri.';
        }
        if ($email === null || $email === '') {
            $errori['email'] = "Inserisci l'email universitaria.";
        } elseif (!preg_match('/^[^@\s]+@studio\.unibo\.it$/i', $email) || strlen($email) > 120) {
            $errori['email'] = 'Usa un indirizzo @studio.unibo.it.';
        }
        if ($password === null || $password === '') {
            $errori['password'] = 'Inserisci la password.';
        } elseif (strlen($password) < 8) {
            $errori['password'] = 'La password deve contenere almeno 8 caratteri.';
        } elseif (strlen($password) > 72) {
            $errori['password'] = 'La password può avere al massimo 72 caratteri.';   // limite di bcrypt
        }
        if (!$accettaRegole) {
            $errori['regole'] = 'Accetta le regole di condotta per continuare.';
        }
        if ($errori) {
            ResponseHelper::error('Controlla i campi evidenziati', 400, $errori);
            return;
        }

        $email = strtolower($email);
        if ($this->repository->findByEmail($email) !== null) {
            ResponseHelper::error('Email già registrata', 409, ['email' => 'Questa email è già registrata.']);
            return;
        }

        $id = $this->repository->create($nome, $cognome, $email, password_hash($password, PASSWORD_DEFAULT));
        $utente = $this->repository->findById($id);
        AuthHelper::accedi($utente);
        ResponseHelper::json($utente, 201);
    }

    // POST /api/auth/login
    public function login()
    {
        $data = RequestHelper::jsonBody();
        $email = $data === null ? null : RequestHelper::testo($data, 'email');
        $password = $data !== null && isset($data['password']) && is_string($data['password']) ? $data['password'] : null;
        if ($email === null || $email === '' || $password === null || $password === '') {
            ResponseHelper::error('Credenziali mancanti', 400);
            return;
        }

        $utente = $this->repository->findByEmail(strtolower($email));
        if ($utente === null || !password_verify($password, $utente['password_hash'])) {
            ResponseHelper::error('Email o password errate', 401);   // stesso messaggio nei due casi
            return;
        }
        if ($utente['stato'] === 'bloccato') {
            ResponseHelper::error('Account bloccato: contatta gli amministratori', 403);
            return;
        }

        unset($utente['password_hash']);   // mai restituire l'hash
        AuthHelper::accedi($utente);
        ResponseHelper::json($utente);
    }

    // POST /api/auth/logout
    public function logout()
    {
        AuthHelper::esci();
        ResponseHelper::noContent();
    }

    // GET /api/auth/me: l'utente corrente oppure null.
    // Rilegge l'utente dal database: se nel frattempo e' stato bloccato o eliminato, la sessione cade.
    public function me()
    {
        $sessione = AuthHelper::utente();
        if ($sessione === null) {
            ResponseHelper::json(null);
            return;
        }
        $utente = $this->repository->findById((int) $sessione['id']);
        if ($utente === null || $utente['stato'] === 'bloccato') {
            AuthHelper::esci();
            ResponseHelper::json(null);
            return;
        }
        $_SESSION['utente'] = $utente;   // dati sempre aggiornati (ruolo, profilo)
        ResponseHelper::json($utente);
    }
}