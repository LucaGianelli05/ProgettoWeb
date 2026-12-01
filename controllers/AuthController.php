<?php
class AuthController {
    private UtenteRepository $repo;

    public function __construct(UtenteRepository $repo) {
        $this->repo = $repo;
    }

    // POST /api/auth/register
    public function register(): void {
        $d = RequestHelper::body();
        if ($d === null) {
            ResponseHelper::error('Body JSON non valido', 400);
            return;
        }

        $nome    = trim((string)($d['nome'] ?? ''));
        $cognome = trim((string)($d['cognome'] ?? ''));
        $email   = strtolower(trim((string)($d['email'] ?? '')));
        $corso   = trim((string)($d['corso'] ?? ''));
        $pwd     = (string)($d['password'] ?? '');
        $anno    = $d['anno'] ?? null;

        if ($nome === '' || $cognome === '' || $corso === ''
            || strlen($nome) > 60 || strlen($cognome) > 60 || strlen($corso) > 120) {
            ResponseHelper::error('Nome, cognome e corso sono obbligatori', 400);
            return;
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || !str_ends_with($email, '@studio.unibo.it')) {
            ResponseHelper::error('Serve un indirizzo @studio.unibo.it', 400);
            return;
        }
        if (strlen($pwd) < 8) {
            ResponseHelper::error('La password deve avere almeno 8 caratteri', 400);
            return;
        }
        if (!is_numeric($anno) || (int)$anno < 1 || (int)$anno > 6) {
            ResponseHelper::error('Anno di corso non valido (1-6)', 400);
            return;
        }
        if ($this->repo->findByEmail($email) !== null) {
            ResponseHelper::error('Email già registrata', 409);
            return;
        }

        $id = $this->repo->create([
            'nome' => $nome, 'cognome' => $cognome, 'email' => $email,
            'password_hash' => password_hash($pwd, PASSWORD_DEFAULT),
            'corso' => $corso, 'anno' => (int)$anno,
        ]);
        $utente = $this->repo->findById($id);
        AuthHelper::login($utente);
        ResponseHelper::json($utente, 201);
    }

    // POST /api/auth/login
    public function login(): void {
        $d = RequestHelper::body();
        $email = strtolower(trim((string)($d['email'] ?? '')));
        $pwd   = (string)($d['password'] ?? '');

        $utente = $this->repo->findByEmail($email);
        // Stesso messaggio per email sbagliata e password sbagliata.
        if ($utente === null || !password_verify($pwd, $utente['password_hash'])) {
            ResponseHelper::error('Credenziali non valide', 401);
            return;
        }
        if ($utente['stato'] === 'bloccato') {
            ResponseHelper::error('Account bloccato', 403);
            return;
        }
        unset($utente['password_hash']);
        AuthHelper::login($utente);
        ResponseHelper::json($utente);
    }

    // POST /api/auth/logout
    public function logout(): void {
        AuthHelper::logout();
        ResponseHelper::noContent();
    }

    // GET /api/auth/me
    public function me(): void {
        $id = AuthHelper::requireLogin();
        $utente = $this->repo->findById($id);
        if ($utente === null || $utente['stato'] === 'bloccato') {
            AuthHelper::logout();
            ResponseHelper::error('Autenticazione richiesta', 401);
            return;
        }
        ResponseHelper::json($utente);
    }
}
