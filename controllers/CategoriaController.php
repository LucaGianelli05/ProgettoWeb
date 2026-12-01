<?php
class CategoriaController {
    private CategoriaRepository $repo;

    public function __construct(CategoriaRepository $repo) {
        $this->repo = $repo;
    }

    // GET /api/categorie
    public function index(): void {
        ResponseHelper::json($this->repo->getAll());
    }
}
