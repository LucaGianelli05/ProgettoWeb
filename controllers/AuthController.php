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
        // la password non va ripulita dagli spazi: li consideriamo parte della password
        $password = null;
        if (isset($data['password']) && is_string($data['password'])) {
            $password = $data['password'];
        }
        $accettaRegole = isset($data['accettaRegole']) && $data['accettaRegole'] === true;

        // Stessi controlli del client: il client si puo' aggirare, quindi PHP ricontrolla tutto.
        $errori = [];
        if ($nome === null || $nome === '' || strlen($nome) > 60) {
            $errori['nome'] = 'Inserisci il tuo nome (massimo 60 caratteri).';
        }
        if ($cognome === null || $cognome === '' || strlen($cognome) > 60) {
            $errori['cognome'] = 'Inserisci il tuo cognome (massimo 60 caratteri).';
        }
        if ($email === null || !preg_match('/^[^@\s]+@studio\.unibo\.it$/i', $email) || strlen($email) > 120) {
            $errori['email'] = 'Usa un indirizzo @studio.unibo.it.';
        }
        if ($password === null || strlen($password) < 8 || strlen($password) > 72) {
            $errori['password'] = 'La password deve contenere da 8 a 72 caratteri.';
        }
        if (!$accettaRegole) {
            $errori['regole'] = 'Accetta le regole di condotta per continuare.';
        }
        if (count($errori) > 0) {
            ResponseHelper::error('Controlla i campi evidenziati', 400, $errori);
            return;
        }

        $email = strtolower($email);
        if ($this->repository->findByEmail($email) !== null) {
            ResponseHelper::error('Email già registrata', 409, ['email' => 'Questa email è già registrata.']);
            return;
        }

        // La password NON si salva mai in chiaro: password_hash() calcola un hash bcrypt con sale.
        $hash = password_hash($password, PASSWORD_DEFAULT);
        $id = $this->repository->create($nome, $cognome, $email, $hash);

        $utente = $this->repository->findById($id);
        AuthHelper::accedi($utente);   // dopo la registrazione l'utente e' gia' loggato
        ResponseHelper::json($utente, 201);
    }

    // POST /api/auth/login
    public function login()
    {
        $data = RequestHelper::jsonBody();
        if ($data === null) {
            ResponseHelper::error('Credenziali mancanti', 400);
            return;
        }
        $email = RequestHelper::testo($data, 'email');
        // la password non va ripulita dagli spazi: li consideriamo parte della password
        $password = null;
        if (isset($data['password']) && is_string($data['password'])) {
            $password = $data['password'];
        }
        if ($email === null || $email === '' || $password === null || $password === '') {
            ResponseHelper::error('Credenziali mancanti', 400);
            return;
        }

        $utente = $this->repository->findByEmail(strtolower($email));
        // password_verify confronta la password inserita con l'hash salvato nel database.
        // Stesso messaggio nei due casi: non diciamo se l'email esiste.
        if ($utente === null || !password_verify($password, $utente['password_hash'])) {
            ResponseHelper::error('Email o password errate', 401);
            return;
        }
        if ($utente['stato'] === 'bloccato') {
            ResponseHelper::error('Account bloccato: contatta gli amministratori', 403);
            return;
        }

        unset($utente['password_hash']);   // l'hash non deve mai uscire dal server
        AuthHelper::accedi($utente);
        ResponseHelper::json($utente);
    }

    // POST /api/auth/logout
    public function logout()
    {
        AuthHelper::esci();
        ResponseHelper::noContent();
    }

    // GET /api/auth/me: l'utente loggato oppure null.
    // Rilegge l'utente dal database, cosi' se nel frattempo e' stato bloccato la sessione cade.
    public function me()
    {
        $idUtente = AuthHelper::idUtente();
        if ($idUtente === null) {
            ResponseHelper::json(null);
            return;
        }
        $utente = $this->repository->findById($idUtente);
        if ($utente === null || $utente['stato'] === 'bloccato') {
            AuthHelper::esci();
            ResponseHelper::json(null);
            return;
        }
        $_SESSION['utente'] = $utente;   // aggiorno i dati in sessione
        ResponseHelper::json($utente);
    }
}
