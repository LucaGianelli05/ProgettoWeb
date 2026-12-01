<?php
class ViaggioController {
    private ViaggioRepository $repo;

    public function __construct(ViaggioRepository $repo) {
        $this->repo = $repo;
    }

    // GET /api/viaggi?q=&destinazione=&data_da=&data_a=&budget_max=&tipo=&categoria=
    //                &posti_liberi=1&aperti=0&ordina=data|prezzo|posti&pagina=1&limite=20
    public function index(): void {
        $f = [];

        foreach (['q', 'destinazione'] as $k) {
            if (isset($_GET[$k]) && trim($_GET[$k]) !== '') {
                $f[$k] = trim($_GET[$k]);
            }
        }
        foreach (['data_da', 'data_a'] as $k) {
            if (isset($_GET[$k]) && $_GET[$k] !== '') {
                if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $_GET[$k])) {
                    ResponseHelper::error("Parametro $k non valido (formato AAAA-MM-GG)", 400);
                    return;
                }
                $f[$k] = $_GET[$k];
            }
        }
        if (isset($_GET['budget_max']) && $_GET['budget_max'] !== '') {
            if (!is_numeric($_GET['budget_max']) || $_GET['budget_max'] < 0) {
                ResponseHelper::error('budget_max non valido', 400);
                return;
            }
            $f['budget_max'] = (float)$_GET['budget_max'];
        }
        if (isset($_GET['tipo']) && $_GET['tipo'] !== '') {
            if (!in_array($_GET['tipo'], ['libera', 'approvazione'], true)) {
                ResponseHelper::error('tipo deve essere libera o approvazione', 400);
                return;
            }
            $f['tipo'] = $_GET['tipo'];
        }
        if (isset($_GET['categoria']) && $_GET['categoria'] !== '') {
            if (!ctype_digit($_GET['categoria'])) {
                ResponseHelper::error('categoria non valida', 400);
                return;
            }
            $f['categoria'] = (int)$_GET['categoria'];
        }

        $f['aperti'] = ($_GET['aperti'] ?? '1') !== '0';
        $f['posti_liberi'] = ($_GET['posti_liberi'] ?? '0') === '1';
        $f['ordina'] = in_array($_GET['ordina'] ?? '', ['data', 'prezzo', 'posti'], true)
            ? $_GET['ordina'] : 'data';

        $limite = min(50, max(1, (int)($_GET['limite'] ?? 20)));
        $pagina = max(1, (int)($_GET['pagina'] ?? 1));
        $f['limite'] = $limite;
        $f['offset'] = ($pagina - 1) * $limite;

        ResponseHelper::json($this->repo->search($f));
    }

    // GET /api/viaggi/{id}
    public function show(int $id): void {
        $viaggio = $this->repo->getById($id);
        $uid = AuthHelper::userId();

        // I viaggi nascosti dal gestore li vedono solo admin e organizzatore.
        $puoVedere = $viaggio !== null && ($viaggio['stato'] !== 'nascosto'
            || AuthHelper::isAdmin() || $viaggio['id_organizzatore'] === $uid);
        if (!$puoVedere) {
            ResponseHelper::error('Viaggio non trovato', 404);
            return;
        }

        $viaggio['partecipanti'] = $this->repo->getPartecipanti($id);
        $viaggio['mia_iscrizione'] = $uid !== null ? $this->repo->getIscrizione($uid, $id) : null;
        ResponseHelper::json($viaggio);
    }
}
