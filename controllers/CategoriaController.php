<?php
class CategoriaController
{
    private $repository;

    public function __construct($repository)
    {
        $this->repository = $repository;
    }

    // GET /api/categorie
    public function index()
    {
        ResponseHelper::json($this->repository->getAll());
    }
}
