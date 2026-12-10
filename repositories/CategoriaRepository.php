<?php
class CategoriaRepository
{
    private $db;

    public function __construct($db)
    {
        $this->db = $db;
    }

    public function getAll()
    {
        $result = $this->db->query('SELECT id, nome FROM categoria ORDER BY nome');
        return $result->fetch_all(MYSQLI_ASSOC);
    }
}
