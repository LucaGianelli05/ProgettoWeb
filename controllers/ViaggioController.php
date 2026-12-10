<?php
class ViaggioController
{
    private $repository;
    private $iscrizioni;

    public function __construct($repository, $iscrizioni)
    {
        $this->repository = $repository;
        $this->iscrizioni = $iscrizioni;
    }

    // GET /api/viaggi
    public function index()
    {
        ResponseHelper::json($this->repository->getAll());
    }

    // GET /api/viaggi/{id}
    public function show($id)
    {
        $viaggio = $this->repository->getById($id);
        $idUtente = AuthHelper::idUtente();

        if ($viaggio === null) {
            ResponseHelper::error('Viaggio non trovato', 404);
            return;
        }
        $organizzatore = (int) $viaggio['id_organizzatore'] === $idUtente;

        // I viaggi nascosti dagli amministratori li vede solo chi li ha organizzati.
        if ($viaggio['stato'] === 'nascosto' && !$organizzatore) {
            ResponseHelper::error('Viaggio non trovato', 404);
            return;
        }

        $viaggio['partecipanti'] = $this->iscrizioni->getPartecipanti($id);

        // Iscrizione dell'utente loggato (null se visitatore o non iscritto)
        $viaggio['mia_iscrizione'] = null;
        if ($idUtente !== null) {
            $viaggio['mia_iscrizione'] = $this->iscrizioni->getIscrizione($idUtente, $id);
        }

        // Le richieste in attesa le vede solo l'organizzatore
        $viaggio['richieste'] = [];
        if ($organizzatore) {
            $viaggio['richieste'] = $this->iscrizioni->getRichieste($id);
        }

        ResponseHelper::json($viaggio);
    }

    // POST /api/viaggi
    public function store()
    {
        $idUtente = AuthHelper::idUtente();
        if ($idUtente === null) {
            ResponseHelper::error('Accesso richiesto', 401);
            return;
        }

        $data = $this->readBody();
        if ($data === null) {
            return;   // readBody ha gia' risposto con 400
        }

        // L'organizzatore e' l'utente in sessione: non ci fidiamo di un id inviato dal frontend.
        $data['id_organizzatore'] = $idUtente;

        $id = $this->repository->create($data);
        ResponseHelper::json($this->repository->getById($id), 201);
    }

    // GET /api/me/viaggi: le due liste della pagina "I miei viaggi"
    public function miei()
    {
        $idUtente = AuthHelper::idUtente();
        if ($idUtente === null) {
            ResponseHelper::error('Accesso richiesto', 401);
            return;
        }

        ResponseHelper::json([
            'partecipo' => $this->repository->getViaggiPartecipo($idUtente),
            'organizzo' => $this->repository->getViaggiOrganizzo($idUtente)
        ]);
    }

    // Legge e valida il body JSON di un nuovo viaggio.
    // Restituisce l'array pronto per il repository, oppure null (dopo aver risposto 400).
    private function readBody()
    {
        $body = RequestHelper::jsonBody();
        if ($body === null) {
            ResponseHelper::error('Dati del viaggio non validi', 400);
            return null;
        }

        $destinazione = RequestHelper::testo($body, 'destinazione');
        $paese = RequestHelper::testo($body, 'paese');
        $titolo = RequestHelper::testo($body, 'titolo');
        $descrizione = RequestHelper::testo($body, 'descrizione');
        $programma = RequestHelper::testo($body, 'programma');
        $alloggio = RequestHelper::testo($body, 'alloggio');
        $foto = RequestHelper::testo($body, 'foto_copertina');
        $dataInizio = RequestHelper::testo($body, 'data_inizio');
        $dataFine = RequestHelper::testo($body, 'data_fine');
        $mezzo = RequestHelper::testo($body, 'mezzo_trasporto');
        $tipo = RequestHelper::testo($body, 'tipo_iscrizione');
        $budget = $body['budget_indicativo'] ?? null;
        $max = $body['max_partecipanti'] ?? null;
        $categoria = $body['categoria'] ?? null;

        $oggi = date('Y-m-d');
        $errori = [];

        if ($destinazione === null || $destinazione === '' || strlen($destinazione) > 100) {
            $errori['destinazione'] = 'Inserisci la destinazione.';
        }
        if ($paese === null || $paese === '' || strlen($paese) > 60) {
            $errori['paese'] = 'Inserisci il paese.';
        }
        if ($descrizione === null || $descrizione === '') {
            $errori['descrizione'] = 'Inserisci una descrizione.';
        }
        if ($alloggio === null || $alloggio === '' || strlen($alloggio) > 150) {
            $errori['alloggio'] = "Indica il tipo di alloggio.";
        }
        if (!RequestHelper::dataValida($dataInizio) || $dataInizio <= $oggi) {
            $errori['data_inizio'] = 'La partenza deve essere una data futura.';
        }
        if (!RequestHelper::dataValida($dataFine) || $dataFine < $dataInizio) {
            $errori['data_fine'] = 'Il ritorno non può essere prima della partenza.';
        }
        if (!is_numeric($budget) || $budget < 0) {
            $errori['budget_indicativo'] = 'Inserisci un budget valido.';
        }
        if (!is_int($max) || $max < 2 || $max > 20) {
            $errori['max_partecipanti'] = 'I partecipanti devono essere tra 2 e 20.';
        }
        if (!is_int($categoria)) {
            $errori['categoria'] = 'Scegli una categoria.';
        }
        if (!in_array($mezzo, ['treno', 'aereo', 'auto', 'pullman', 'altro'])) {
            $errori['mezzo_trasporto'] = 'Scegli un mezzo di trasporto.';
        }
        if (!in_array($tipo, ['libera', 'approvazione'])) {
            $errori['tipo_iscrizione'] = 'Scegli il tipo di iscrizione.';
        }
        if ($titolo !== null && strlen($titolo) > 120) {
            $errori['titolo'] = 'Il titolo può avere al massimo 120 caratteri.';
        }
        if ($foto !== null && strlen($foto) > 255) {
            $errori['foto_copertina'] = "L'indirizzo dell'immagine è troppo lungo (massimo 255 caratteri).";
        } elseif ($foto !== null && $foto !== '' && (!filter_var($foto, FILTER_VALIDATE_URL) || !preg_match('#^https?://#i', $foto))) {
            // accettiamo solo link http/https: niente "javascript:", "data:", "file:" o altri schemi strani
            $errori['foto_copertina'] = "L'indirizzo dell'immagine non è valido.";
        }

        if (count($errori) > 0) {
            ResponseHelper::error('Controlla i campi del viaggio', 400, $errori);
            return null;
        }

        // Campi facoltativi: stringa vuota diventa NULL nel database
        if ($titolo === null || $titolo === '') {
            $titolo = 'Un viaggio a ' . $destinazione;
        }
        if ($programma === '') {
            $programma = null;
        }
        if ($foto === '') {
            $foto = null;
        }

        // Le iscrizioni (e la possibilita' di uscire) chiudono il giorno prima della partenza.
        $giornoPrima = date('Y-m-d', strtotime($dataInizio . ' -1 day'));

        return [
            'titolo' => $titolo,
            'destinazione' => $destinazione,
            'paese' => $paese,
            'data_inizio' => $dataInizio,
            'data_fine' => $dataFine,
            'descrizione' => $descrizione,
            'programma' => $programma,
            'budget_indicativo' => (float) $budget,
            'mezzo_trasporto' => $mezzo,
            'alloggio' => $alloggio,
            'min_partecipanti' => 2,          // serve almeno un compagno di viaggio
            'max_partecipanti' => $max,
            'scadenza_iscrizioni' => $giornoPrima,
            'data_limite_uscita' => $giornoPrima,
            'tipo_iscrizione' => $tipo,
            'foto_copertina' => $foto,
            'categoria' => $categoria
        ];
    }
}
