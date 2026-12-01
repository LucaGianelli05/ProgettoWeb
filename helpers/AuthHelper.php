<?php
// Autenticazione con sessione PHP (cookie di sessione, httponly).
class AuthHelper {
    private static function start(bool $create): void {
        if (session_status() !== PHP_SESSION_NONE) {
            return;
        }
        // Per richieste anonime non creiamo la sessione.
        if (!$create && !isset($_COOKIE[session_name()])) {
            return;
        }
        session_set_cookie_params(['path' => '/', 'httponly' => true, 'samesite' => 'Lax']);
        session_start();
    }

    public static function login(array $utente): void {
        self::start(true);
        session_regenerate_id(true);
        $_SESSION['utente_id'] = (int)$utente['id'];
        $_SESSION['ruolo'] = $utente['ruolo'];
    }

    public static function logout(): void {
        self::start(false);
        if (session_status() === PHP_SESSION_ACTIVE) {
            $_SESSION = [];
            session_destroy();
        }
    }

    public static function userId(): ?int {
        self::start(false);
        return $_SESSION['utente_id'] ?? null;
    }

    public static function isAdmin(): bool {
        self::start(false);
        return ($_SESSION['ruolo'] ?? null) === 'admin';
    }

    // Da usare all'inizio dei metodi che richiedono il login.
    public static function requireLogin(): int {
        $id = self::userId();
        if ($id === null) {
            ResponseHelper::error('Autenticazione richiesta', 401);
            exit;
        }
        return $id;
    }

    public static function requireAdmin(): int {
        $id = self::requireLogin();
        if (!self::isAdmin()) {
            ResponseHelper::error('Operazione riservata agli amministratori', 403);
            exit;
        }
        return $id;
    }
}
