<?php
class AuthHelper
{
    // Utente in sessione oppure null. L'identita' si prende SEMPRE da qui, mai dal body.
    public static function utente()
    {
        return $_SESSION['utente'] ?? null;
    }

    public static function accedi($utente)
    {
        session_regenerate_id(true);   // contro il furto di sessione
        $_SESSION['utente'] = $utente;
    }

    public static function esci()
    {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $p = session_get_cookie_params();
            setcookie(session_name(), '', time() - 3600, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
        }
        session_destroy();
    }

    // Per gli endpoint protetti: risponde 401 e restituisce null se non c'e' login.
    public static function richiediLogin()
    {
        $utente = self::utente();
        if ($utente === null) {
            ResponseHelper::error('Accesso richiesto', 401);
        }
        return $utente;
    }

    // 401 senza sessione, 403 se non admin.
    public static function richiediAdmin()
    {
        $utente = self::richiediLogin();
        if ($utente === null) {
            return null;
        }
        if ($utente['ruolo'] !== 'admin') {
            ResponseHelper::error('Permesso negato', 403);
            return null;
        }
        return $utente;
    }
}