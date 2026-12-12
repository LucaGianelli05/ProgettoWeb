<?php
class NotificaController
{
    private $repository;

    public function __construct($repository)
    {
        $this->repository = $repository;
    }

    // GET /api/notifiche
    public function index()
    {
        $idUtente = AuthHelper::idUtente();
        if ($idUtente === null) {
            ResponseHelper::error('Accesso richiesto', 401);
            return;
        }
        ResponseHelper::json($this->repository->getByUtente($idUtente));
    }

    // PUT /api/notifiche/lette
    public function segnaLette()
    {
        $idUtente = AuthHelper::idUtente();
        if ($idUtente === null) {
            ResponseHelper::error('Accesso richiesto', 401);
            return;
        }
        $this->repository->segnaTutteLette($idUtente);
        ResponseHelper::noContent();
    }
}
