<?php
class DashboardController
{
    private $repository;

    public function __construct($repository)
    {
        $this->repository = $repository;
    }

    // GET /api/admin/dashboard
    public function index()
    {
        // Solo gli amministratori possono accedere alla dashboard.
        AuthHelper::richiediAdmin();

        // Recupera i dati reali dal database.
        $statistiche = $this->repository->getStatistiche();
        $ultimiViaggi = $this->repository->getUltimiViaggi();

        // Restituisce un'unica risposta JSON al frontend.
        ResponseHelper::json([
            'statistiche' => $statistiche,
            'ultimi_viaggi' => $ultimiViaggi
        ]);
    }
}
