<?php
// Gestione della sessione PHP dell'utente.
class AuthHelper
{
    // Restituisce l'utente salvato in sessione, oppure null se nessuno ha fatto il login.
    // L'identita' dell'utente si prende SEMPRE da qui, mai dal body della richiesta.
    public static function utente()
    {
        if (isset($_SESSION['utente'])) {
            return $_SESSION['utente'];
        }
        return null;
    }

    // Comodo per i controller: l'id dell'utente loggato oppure null.
    public static function idUtente()
    {
        $utente = self::utente();
        if ($utente === null) {
            return null;
        }
        return (int) $utente['id'];
    }

    public static function accedi($utente)
    {
        session_regenerate_id(true);   // nuovo identificativo di sessione dopo il login
        $_SESSION['utente'] = $utente;
    }

    public static function esci()
    {
        $_SESSION = [];
        setcookie(session_name(), '', time() - 3600, '/');   // facciamo scadere anche il cookie
        session_destroy();
    }
}
