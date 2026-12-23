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

        if (AuthHelper::utente()['ruolo'] === 'admin') {
            ResponseHelper::error('Gli amministratori non creano viaggi', 403);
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

    // POST /api/viaggi/{id}/annulla   body: {"motivo": "..."}
    // Puo' annullare l'organizzatore oppure un amministratore. Gli iscritti ricevono una notifica.
    // Non esiste la modifica di un viaggio: l'organizzatore lo annulla e ne crea uno nuovo.
    public function annulla($id)
    {
        $utente = AuthHelper::utente();
        if ($utente === null) {
            ResponseHelper::error('Accesso richiesto', 401);
            return;
        }

        $viaggio = $this->repository->getById($id);
        if ($viaggio === null) {
            ResponseHelper::error('Viaggio non trovato', 404);
            return;
        }

        $organizzatore = (int) $viaggio['id_organizzatore'] === (int) $utente['id'];
        $admin = $utente['ruolo'] === 'admin';
        if (!$organizzatore && !$admin) {
            ResponseHelper::error("Solo l'organizzatore o un amministratore possono annullare il viaggio", 403);
            return;
        }

        if ($viaggio['stato'] !== 'attivo') {
            ResponseHelper::error('Il viaggio è già annullato', 409);
            return;
        }
        if ($viaggio['data_inizio'] <= date('Y-m-d')) {
            ResponseHelper::error('Non si può annullare un viaggio già partito o concluso', 400);
            return;
        }

        $data = RequestHelper::jsonBody();
        $motivo = null;
        if ($data !== null) {
            $motivo = RequestHelper::testo($data, 'motivo');
        }
        if ($motivo === null || $motivo === '') {
            ResponseHelper::error("Inserisci il motivo dell'annullamento", 400);
            return;
        }
        if (strlen($motivo) > 200) {
            ResponseHelper::error('Il motivo può avere al massimo 200 caratteri', 400);
            return;
        }

        // chi annulla non riceve la notifica
        $this->repository->annulla($id, $motivo, (int) $utente['id']);
        ResponseHelper::json($this->repository->getById($id));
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
        $min = $body['min_partecipanti'] ?? null;
        $max = $body['max_partecipanti'] ?? null;
        $categoria = $body['categoria'] ?? null;

        // Iscrizioni e uscite chiudono una settimana prima della partenza:
        // quindi la partenza deve essere almeno tra 7 giorni.
        $oggi = date('Y-m-d');
        $unaSettimanaPrima = null;
        if (RequestHelper::dataValida($dataInizio)) {
            $unaSettimanaPrima = date('Y-m-d', strtotime($dataInizio . ' -7 days'));
        }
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
        if ($unaSettimanaPrima === null || $unaSettimanaPrima < $oggi) {
            $errori['data_inizio'] = 'La partenza deve essere tra almeno 7 giorni: le iscrizioni chiudono una settimana prima.';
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
        if (!is_int($min) || $min < 2 || (is_int($max) && $min > $max)) {
            $errori['min_partecipanti'] = 'Il minimo deve essere almeno 2 e non superare il massimo.';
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
            'min_partecipanti' => $min,       // se alla scadenza non si raggiunge, il viaggio si annulla
            'max_partecipanti' => $max,
            'scadenza_iscrizioni' => $unaSettimanaPrima,
            'data_limite_uscita' => $unaSettimanaPrima,
            'tipo_iscrizione' => $tipo,
            'foto_copertina' => $foto,
            'categoria' => $categoria
        ];
    }
}
