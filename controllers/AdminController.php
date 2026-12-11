<?php
class AdminController
{
    private $repository;

    public function __construct($repository)
    {
        $this->repository = $repository;
    }

    // GET /api/admin/dashboard
    public function dashboard()
    {
        // Verifica che ci sia un utente autenticato
        $utente = AuthHelper::utente();

        if ($utente === null) {
            ResponseHelper::error('Accesso richiesto', 401);
            return;
        }

        // Solo gli amministratori possono accedere alla dashboard
        if ($utente['ruolo'] !== 'admin') {
            ResponseHelper::error('Permessi insufficienti', 403);
            return;
        }

        ResponseHelper::json([
            'statistiche' => $this->repository->getStatistiche(),
            'ultimi_viaggi' => $this->repository->getUltimiViaggi()
        ]);
    }
}
