<?php
class CategoriaRepository {
    private mysqli $db;

    public function __construct(mysqli $db) {
        $this->db = $db;
    }

    public function getAll(): array {
        $result = $this->db->query('SELECT id, nome FROM categoria ORDER BY nome');
        return $result->fetch_all(MYSQLI_ASSOC);
    }
}
