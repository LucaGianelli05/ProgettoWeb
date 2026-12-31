// Unico punto di accesso alle API: gestione degli errori centralizzata.
export async function richiestaAPI(path, options = {}) {
    options.cache = 'no-store';                          // dati sempre aggiornati dal server
    const risposta = await fetch('./api/' + path, options);

    if (risposta.status === 204) return null;            // 204 non ha body JSON

    let dati = null;
    try {
        dati = await risposta.json();
    } catch (e) {
        // risposta non JSON: gestita sotto con un messaggio generico
    }

    if (!risposta.ok) {                                  // fetch NON lancia errori per 4xx/5xx
        let messaggio = 'Errore HTTP: ' + risposta.status;
        let campi = null;                                // errori per campo, es. { email: '...' }
        if (dati !== null) {
            if (dati.errore) messaggio = dati.errore;
            if (dati.campi) campi = dati.campi;
        }

        const errore = new Error(messaggio);
        errore.status = risposta.status;
        errore.campi = campi;
        throw errore;
    }
    return dati;
}

// Opzioni per POST/PUT con body JSON
export function jsonOptions(method, body) {
    return {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    };
}

// ---------------------------------------------------------------------------
// Adapter: converte i dati PHP nel formato usato dai componenti Vue
// ---------------------------------------------------------------------------

const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];

// Illustrazione SVG mostrata nelle card, scelta in base alla categoria
const ILLUSTRAZIONI = {
    'Mare': 'borghi',
    'Montagna': 'natura',
    'Natura': 'natura',
    'Avventura': 'natura',
    'Sport': 'natura',
    'Città': 'citta',
    'Cultura': 'citta',
    'Cibo': 'citta'
};

const MEZZI = {
    treno: 'Treno',
    aereo: 'Aereo',
    auto: 'Auto',
    pullman: 'Pullman',
    altro: 'Altro'
};

function creaData(data) {
    return new Date(data + 'T00:00:00');
}

// Data di oggi nel formato AAAA-MM-GG (ora locale, non UTC)
export function dataDiOggi() {
    const oggi = new Date();
    const mese = String(oggi.getMonth() + 1).padStart(2, '0');
    const giorno = String(oggi.getDate()).padStart(2, '0');
    return `${oggi.getFullYear()}-${mese}-${giorno}`;
}

// "2027-06-15" -> "15 giu 2027"
export function formattaData(data) {
    const d = creaData(data);
    return `${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}`;
}

// Etichetta compatta delle date, es. "15–20 giu 2027"
export function formattaIntervalloDate(inizio, fine) {
    const a = creaData(inizio);
    const b = creaData(fine);

    if (a.getFullYear() !== b.getFullYear()) {
        return `${formattaData(inizio)} – ${formattaData(fine)}`;
    }
    if (a.getMonth() === b.getMonth()) {
        if (a.getDate() === b.getDate()) return formattaData(inizio);
        return `${a.getDate()}–${b.getDate()} ${MESI[a.getMonth()]} ${a.getFullYear()}`;
    }
    return `${a.getDate()} ${MESI[a.getMonth()]} – ${b.getDate()} ${MESI[b.getMonth()]} ${a.getFullYear()}`;
}

export function calcolaDurata(inizio, fine) {
    const giorni = Math.round((creaData(fine) - creaData(inizio)) / (1000 * 60 * 60 * 24)) + 1;
    return `${giorni} ${giorni === 1 ? 'giorno' : 'giorni'}`;
}

// "Città, Cultura" -> ["Città", "Cultura"]
function separaCategorie(testo) {
    return testo ? testo.split(', ') : [];
}

export function illustrazionePer(categorie) {
    return ILLUSTRAZIONI[categorie[0]] || 'borghi';
}

export function adattaViaggio(v) {
    const categorie = separaCategorie(v.categorie);
    const postiMassimi = Number(v.max_partecipanti);
    const partecipanti = Number(v.occupati);

    let stato = v.tipo_iscrizione === 'libera' ? 'Iscrizione libera' : 'Su approvazione';
    if (v.stato === 'annullato') stato = 'Annullato';

    return {
        id: Number(v.id),
        titolo: v.titolo,
        destinazione: v.destinazione,
        paese: v.paese,
        localita: v.destinazione,
        categorie: categorie,
        categoria: categorie.join(', '),
        illustrazione: illustrazionePer(categorie),
        immagine: v.foto_copertina || '',

        dataInizio: v.data_inizio,
        dataFine: v.data_fine,
        dataPartenza: formattaData(v.data_inizio),
        dataRitorno: formattaData(v.data_fine),
        dataLabel: formattaIntervalloDate(v.data_inizio, v.data_fine),
        durata: calcolaDurata(v.data_inizio, v.data_fine),
        scadenzaIscrizioni: v.scadenza_iscrizioni,

        prezzo: Number(v.budget_indicativo),
        tipoPrezzo: 'stimato',

        postiMassimi: postiMassimi,
        minPartecipanti: Number(v.min_partecipanti),
        partecipanti: partecipanti,
        postiLiberi: postiMassimi - partecipanti,

        mezzo: MEZZI[v.mezzo_trasporto] || v.mezzo_trasporto,
        alloggio: v.alloggio,
        tipoIscrizione: v.tipo_iscrizione,
        stato: stato,
        statoViaggio: v.stato,
        motivoAnnullamento: v.motivo_annullamento,

        descrizione: v.descrizione,
        programma: v.programma ? v.programma.split('\n').filter(riga => riga.trim() !== '') : [],

        idOrganizzatore: Number(v.id_organizzatore),
        organizzatore: `${v.nome_organizzatore} ${v.cognome_organizzatore}`,

        // presenti solo nel dettaglio
        partecipantiLista: v.partecipanti || [],
        richieste: v.richieste || [],
        miaIscrizione: v.mia_iscrizione ? v.mia_iscrizione.stato : null
    };
}

// ---------------------------------------------------------------------------
// Funzioni usate dalle viste
// ---------------------------------------------------------------------------

export async function caricaViaggi() {
    return (await richiestaAPI('viaggi')).map(adattaViaggio);
}

export async function caricaViaggio(id) {
    return adattaViaggio(await richiestaAPI('viaggi/' + id));
}

export function caricaCategorie() {
    return richiestaAPI('categorie');
}

export function creaViaggio(dati) {
    return richiestaAPI('viaggi', jsonOptions('POST', dati));
}

export function iscrivitiViaggio(id) {
    return richiestaAPI('viaggi/' + id + '/iscrizione', { method: 'POST' });
}

export function esciViaggio(id) {
    return richiestaAPI('viaggi/' + id + '/iscrizione', { method: 'DELETE' });
}

// azione: 'accetta' oppure 'rifiuta'
export function decidiRichiesta(idViaggio, idUtente, azione) {
    return richiestaAPI('viaggi/' + idViaggio + '/iscrizioni/' + idUtente, jsonOptions('PUT', { azione }));
}

// L'organizzatore (o un admin) annulla il viaggio: gli iscritti ricevono una notifica
export function annullaViaggio(id, motivo) {
    return richiestaAPI('viaggi/' + id + '/annulla', jsonOptions('POST', { motivo }));
}

export function caricaNotifiche() {
    return richiestaAPI('notifiche');
}

export function segnaNotificheLette() {
    return richiestaAPI('notifiche/lette', { method: 'PUT' });
}

// Giorni che mancano a una data AAAA-MM-GG (0 = oggi)
export function giorniMancanti(data) {
    const differenza = creaData(data) - creaData(dataDiOggi());
    return Math.round(differenza / (1000 * 60 * 60 * 24));
}

export function caricaMieiViaggi() {
    return richiestaAPI('me/viaggi');
}

export function caricaProfilo() {
    return richiestaAPI('profilo');
}

export function salvaProfilo(dati) {
    return richiestaAPI('profilo', jsonOptions('PUT', dati));
}

export function caricaDashboardAdmin() {
    return richiestaAPI('admin/dashboard');
}


// ---------------------------------------------------------------------------
// Funzioni amministratore - Gestione utenti
// ---------------------------------------------------------------------------

// Carica gli utenti con eventuali filtri di ricerca e ruolo
export function caricaUtentiAdmin(ricerca = '', ruolo = '') {
    const parametri = new URLSearchParams({
        ricerca,
        ruolo
    });

    return richiestaAPI('admin/utenti?' + parametri.toString());
}

// Modifica lo stato di un account (attivo / bloccato)
export function aggiornaStatoUtenteAdmin(id, stato) {
    return richiestaAPI(
        'admin/utenti/' + id + '/stato',
        jsonOptions('PUT', { stato })
    );
}


// ---------------------------------------------------------------------------
// Funzioni amministratore - Gestione viaggi
// ---------------------------------------------------------------------------

// Carica i viaggi con i filtri e le statistiche della pagina admin
export function caricaViaggiAdmin(ricerca = '', stato = '', categoria = '') {
    const parametri = new URLSearchParams({
        ricerca,
        stato,
        categoria
    });

    return richiestaAPI('admin/viaggi?' + parametri.toString());
}

// Toglie un partecipante da un viaggio
export function rimuoviPartecipanteAdmin(idViaggio, idUtente) {
    return richiestaAPI(
        'admin/viaggi/' + idViaggio + '/partecipanti/' + idUtente,
        { method: 'DELETE' }
    );
}
