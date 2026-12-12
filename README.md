# UniTrip

Applicazione full-stack per organizzare viaggi tra studenti Unibo.
Frontend Vue 3 + Vue Router (da CDN), backend API REST in PHP + MySQLi orientato agli oggetti,
stessa architettura dei laboratori di Tecnologie Web.

## Setup

1. La cartella deve stare in `C:\xampp\htdocs\ProgettoWeb`.
2. Avvia **Apache** e **MySQL** da XAMPP.
3. In phpMyAdmin importa, nell'ordine:
   - `database/creazione_db.sql` (crea il database `unitrip`; inizia con `DROP DATABASE`)
   - `database/inserisci_dati.sql` (dati di prova)
4. Controlla i parametri in `config/database.php` (default XAMPP: `root`, password vuota).
5. Apri `http://localhost/ProgettoWeb/`.
   Test veloce delle API: `http://localhost/ProgettoWeb/api/categorie` deve restituire 10 categorie.

Utenti di prova, password `Password1!`:
`marco.rossi@`, `giulia.bianchi@`, `sara.conti@`, `davide.neri@`, `luca.ferri@` (admin) + `studio.unibo.it`.

- Viaggio 1 (Cinque Terre, di Marco): su approvazione, con due richieste in attesa.
- Viaggio 3 (Dolomiti): al completo.
- Viaggio 5 (Firenze): già concluso, compare tra i "Viaggi fatti" di Marco e Giulia.

Dopo ogni modifica allo schema: modifica **`database/creazione_db.sql`**, commit, e gli altri lo reimportano.

## Struttura

```
docs/                relazione sul design, uso della GenAI, mockup (da consegnare)
index.html           pagina unica dell'app Vue
css/                 fogli di stile
js/app.js            crea e monta l'app (ripristina prima la sessione)
js/router.js         rotte Vue + guardia per le pagine riservate
js/auth.js           stato condiviso dell'utente loggato (login, registra, logout)
js/data.js           unico punto di accesso alle API + adapter dei dati PHP
js/components/       Navbar, BottomNav
js/views/            Home, Esplora, DettaglioViaggio, CreaViaggio, ImieiViaggi, Profilo, Login
api/.htaccess        riscrive /api/... verso api/index.php
api/index.php        router: metodo + percorso -> metodo del controller, gestione errori
config/              connessione al database
controllers/         HTTP: legge l'input, valida, risponde. Nessun SQL.
repositories/        SQL con prepared statements. Nessuna conoscenza di HTTP.
helpers/             ResponseHelper (JSON), RequestHelper (body), AuthHelper (sessione)
database/            schema e dati di prova
```

Regole:
- Il controller non contiene query; il repository non usa `$_GET`, `header()` o `ResponseHelper`.
- Query sempre con **prepared statements** (`?` + `bind_param`). FROM con virgole e WHERE.
- Scritture su più tabelle (viaggio + categoria, profilo + interessi) in **transazione**.
- Rotte protette: `$idUtente = AuthHelper::idUtente();` e se è `null` si risponde 401.
- L'identità dell'utente si prende sempre dalla sessione, mai dal body della richiesta.
- Gli errori dei trigger (es. `Viaggio completo`) arrivano al client come **409** con il messaggio del trigger.

### Aggiungere un endpoint (3 passi)

1. Metodo SQL nel repository.
2. Metodo nel controller che valida e risponde (`ResponseHelper::json(..., 201)`).
3. Un ramo `elseif` in `api/index.php` (con `preg_match` se il percorso contiene un id).

## Sicurezza: password e sessioni

**Password**: mai salvate in chiaro. In registrazione `password_hash($password, PASSWORD_DEFAULT)`
(bcrypt con sale casuale), al login `password_verify()`. L'hash non viene mai restituito al client.

**Sessioni PHP classiche (`session_start()` + `$_SESSION`), non JWT.** Motivi:
- è il metodo visto a lezione (lab PHP e Vue);
- frontend e backend sono sulla stessa origine (stesso Apache): il browser invia il cookie da solo,
  senza CORS e senza dover salvare token in JavaScript;
- il cookie è `httponly` (JavaScript non lo legge, quindi un eventuale XSS non ruba la sessione)
  e `samesite=Lax` (non parte da richieste di altri siti);
- il logout è immediato: `session_destroy()` invalida la sessione sul server.
  Con un JWT il token resterebbe valido fino alla scadenza, servirebbe una blacklist;
- dopo il login `session_regenerate_id(true)` cambia l'identificativo (contro la session fixation).

JWT ha senso con API usate da più domini o app mobile, non nel nostro caso.

**Immagini dei viaggi**: oggi non si caricano file, si salva solo un link (`foto_copertina`).
- Il PHP accetta solo link `http://` o `https://` validi (`filter_var` + controllo dello schema) e lunghi
  al massimo 255 caratteri: niente `javascript:`, `data:`, `file:`.
- Vue inserisce il link con `:src` e i testi con `{{ }}`, che fanno l'escape automatico: niente XSS.
- Dentro `<img>` il browser non esegue script, nemmeno se il link punta a un SVG.
- Limite noto: il link punta a un sito esterno, che può cambiare immagine o sparire (in quel caso
  si vede l'illustrazione) e vede l'IP di chi apre la pagina.

Se in futuro si aggiunge il caricamento di file (come `ImageController` nel lab PHP e Vue):
controllare `$_FILES['immagine']['error']`, limitare la dimensione (es. 2 MB), verificare il tipo reale
con `getimagesize()` / `finfo` (non fidarsi dell'estensione né del nome), salvare con un nome casuale
(`bin2hex(random_bytes(16))`) e `move_uploaded_file()` nella cartella `img/`, accettare solo JPEG/PNG/WebP.

## Endpoint

| Metodo e percorso | Descrizione | Login |
| --- | --- | --- |
| POST `/auth/register` | Registrazione (solo @studio.unibo.it) | no |
| POST `/auth/login` | Login, crea la sessione | no |
| POST `/auth/logout` | Logout | no |
| GET `/auth/me` | Utente loggato oppure `null` | no |
| GET `/categorie` | Elenco categorie | no |
| GET `/viaggi` | Viaggi attivi con iscrizioni aperte (i filtri li fa Vue) | no |
| GET `/viaggi/{id}` | Dettaglio + partecipanti + `mia_iscrizione` + `richieste` (solo organizzatore) | no |
| POST `/viaggi` | Crea viaggio + categoria (transazione) | sì |
| POST `/viaggi/{id}/iscrizione` | Partecipa (libera) o richiedi di partecipare (approvazione) | sì |
| DELETE `/viaggi/{id}/iscrizione` | Esci dal viaggio o ritira la richiesta | sì |
| PUT `/viaggi/{id}/iscrizioni/{idUtente}` | Body `{"azione": "accetta"}` o `"rifiuta"` (solo organizzatore) | sì |
| GET `/me/viaggi` | `{ partecipo: [...], organizzo: [...] }` | sì |
| GET `/profilo` | Dati, interessi e viaggi fatti dell'utente loggato | sì |
| PUT `/profilo` | Modifica nome, cognome, corso, anno, bio, interessi | sì |
| POST `/viaggi/{id}/annulla` | Body `{"motivo": "..."}`: annulla (organizzatore o admin), notifica agli iscritti | sì |
| GET `/notifiche` | Ultime 20 notifiche dell'utente | sì |
| PUT `/notifiche/lette` | Segna tutte le notifiche come lette (apertura della campanella) | sì |
| GET `/admin/dashboard` | Statistiche e ultimi viaggi | admin |
| GET `/admin/utenti` | Elenco utenti (`?ricerca=&ruolo=`) | admin |
| PUT `/admin/utenti/{id}/stato` | Body `{"stato": "attivo"}` o `"bloccato"` | admin |
| GET `/admin/viaggi` | Elenco viaggi + statistiche (`?ricerca=&stato=&categoria=`) | admin |
| DELETE `/admin/viaggi/{id}/partecipanti/{idUtente}` | Rimuove un partecipante dal viaggio | admin |

## Decisioni del gruppo

- **Niente modifica dei viaggi**: l'organizzatore annulla il viaggio (con un motivo) e ne crea uno nuovo.
- **Admin**: blocco utenti, rimozione di un partecipante da un viaggio, statistiche, annullamento.
  Non esistono i viaggi "nascosti".
- **Notifiche**: quando un viaggio viene annullato tutti gli iscritti (confermati o in attesa) ricevono
  una notifica, visibile dalla campanella nella navbar. In "I miei viaggi" un banner mostra quanti
  giorni mancano alla prossima partenza.
- **Chi è stato rifiutato** (o rimosso) non può più iscriversi a quel viaggio.
- **Scadenza**: iscrizioni e uscite chiudono **una settimana prima** della partenza. Il minimo di
  partecipanti si sceglie nel form (almeno 2). Se alla scadenza non si raggiunge il minimo, il viaggio
  viene annullato in automatico (vedi `ViaggioRepository::annullaSottoMinimo()`, chiamato da
  `api/index.php` a ogni richiesta, perché non c'è un cron).
- **Foto**: solo link, nessun upload di file.
- Gli amministratori non partecipano e non creano viaggi (controllato sia dal router Vue sia dal PHP).

Da decidere: le **segnalazioni** (tabella `segnalazione` e pagina admin vuota) non sono nelle decisioni
sopra e manca l'endpoint per crearle.

## Cose da sapere sullo schema

- La chiave di `iscrizione` è (utente, viaggio): chi rientra dopo essere uscito viene aggiornato con
  `UPDATE` (un `INSERT` darebbe errore 1062). Chi è stato rifiutato o rimosso non può riprovare.
- L'organizzatore è iscritto in automatico (trigger `trg_viaggio_ai`): il PHP **non** inserisce la sua
  iscrizione e lui non può uscire.
- Alla creazione, scadenza iscrizioni e data limite di uscita sono fissate a una settimana prima della
  partenza: per questo la partenza deve essere tra almeno 7 giorni.
- `viaggio.stato` può essere solo `attivo` o `annullato`.
- Annullamento: `stato = 'annullato'` **e** `motivo_annullamento` valorizzato (c'è un CHECK).
  Il viaggio non si cancella: resta nello storico di chi partecipava.
- `foto_copertina` contiene un link a un'immagine (massimo 255 caratteri). Se manca o il link non
  funziona, Esplora mostra l'illustrazione e il dettaglio non mostra la foto.

## Se una modifica al JS non si vede

Il browser tiene in cache i file JavaScript: ricaricate con **Ctrl+Shift+R**, oppure tenete aperti i
DevTools (F12) con **Network > Disable cache** spuntato.

## Test con Postman

Per le rotte protette fate prima `POST /auth/login` con body JSON `{"email": "...", "password": "..."}`:
Postman conserva il cookie di sessione. Nei body POST/PUT usate `Body > raw > JSON`.
Postman e il browser hanno cookie separati.
