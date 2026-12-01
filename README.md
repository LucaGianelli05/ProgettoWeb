# UniTrip: backend PHP

API REST in PHP + MySQLi (OOP), stessa architettura del laboratorio PHP.

## Setup (una volta a testa)

1. Copia la cartella in `C:\xampp\htdocs\` come `unitrip`.
2. Avvia **Apache** e **MySQL** da XAMPP.
3. In phpMyAdmin importa, nell'ordine: `database/creazione_db.sql`, poi `database/dati_prova.sql`.
4. Controlla i parametri in `config/database.php` (default XAMPP: root, password vuota).
5. Prova: `http://localhost/unitrip/api/categorie` deve restituire un JSON con 7 categorie.

Dopo ogni modifica allo schema: modifica **`creazione_db.sql`** (non solo phpMyAdmin), commit, e gli altri la reimportano (lo script inizia con `DROP DATABASE`).

Utenti di prova (password `Password1!`): `luca.ferri@` (admin), `marco.rossi@`, `giulia.bianchi@`, `sara.conti@`, `davide.neri@` + `studio.unibo.it`.
Il viaggio 3 (Dolomiti) e' al completo; il viaggio 1 ha due richieste in attesa.

## Struttura e regole

```
api/index.php        router: tabella delle rotte + gestione errori
api/.htaccess        riscrittura URL verso index.php
config/              connessione al database
controllers/         HTTP: input, validazione, risposta. Nessun SQL.
repositories/        SQL e MySQLi. Nessuna conoscenza di HTTP.
helpers/             ResponseHelper (JSON), RequestHelper (body), AuthHelper (sessione)
database/            schema e dati di prova
```

- Il controller non contiene query; il repository non usa `$_GET`, `header()` o `ResponseHelper`.
- Query sempre con **prepared statements** (`?` + `bind_param`). FROM con virgole e WHERE.
- Scritture su piu' tabelle (viaggio + categorie, ecc.) in **transazione** (`begin_transaction`, `commit`, `rollback`).
- Per le rotte protette: `$uid = AuthHelper::requireLogin();` (o `requireAdmin()`) come prima riga del metodo.
- Errori dei trigger (`Viaggio completo`, ecc.) arrivano gia' come **409** con il messaggio del trigger.

### Aggiungere un endpoint (3 passi)

1. Metodo SQL nel repository (es. `ViaggioRepository::create`).
2. Metodo nel controller che valida e risponde (`ResponseHelper::json(..., 201)`).
3. Una riga nella tabella `$routes` di `api/index.php`. I `(\d+)` nel pattern arrivano come interi:
   `['PUT', 'viaggi/(\d+)/iscrizioni/(\d+)', fn($idViaggio, $idUtente) => ...]`

## Endpoint e divisione del lavoro

| Metodo e percorso | Descrizione | Stato | Area |
| --- | --- | --- | --- |
| POST `/auth/register` | Registrazione (solo @studio.unibo.it) | fatto | A |
| POST `/auth/login` | Login, crea la sessione | fatto | A |
| POST `/auth/logout` | Logout | fatto | A |
| GET `/auth/me` | Utente loggato | fatto | A |
| GET `/categorie` | Elenco categorie | fatto | B |
| GET `/viaggi` | Elenco con filtri (vedi sotto) | fatto | B |
| GET `/viaggi/{id}` | Dettaglio + partecipanti + `mia_iscrizione` | fatto | B |
| POST `/viaggi` | Crea viaggio + categorie (transazione) | da fare | B |
| PUT `/viaggi/{id}` | Modifica (solo organizzatore) | da fare | B |
| POST `/viaggi/{id}/annulla` | Annulla con motivo | da fare | B |
| POST `/viaggi/{id}/iscrizione` | Partecipa / richiedi di partecipare | da fare | C |
| DELETE `/viaggi/{id}/iscrizione` | Esci o annulla la richiesta | da fare | C |
| GET `/viaggi/{id}/richieste` | Richieste in attesa (organizzatore) | da fare | C |
| PUT `/viaggi/{id}/iscrizioni/{idUtente}` | Accetta, rifiuta, rimuovi | da fare | C |
| GET `/me/viaggi?ruolo=` | `partecipo`, `organizzo`, `passati` | da fare | C |
| GET `/notifiche`, PUT `/notifiche/{id}/letta` | Notifiche | da fare | C |
| GET `/utenti/{id}`, PUT `/me` | Profilo pubblico e modifica | da fare | A |
| GET `/admin/utenti`, PUT `/admin/utenti/{id}` | Elenco e blocco | da fare | A |
| PUT `/admin/viaggi/{id}` | Nascondi viaggio | da fare | A |
| GET `/admin/statistiche` | Numeri per la dashboard | da fare | A |

Filtri di `GET /viaggi` (tutti opzionali): `q`, `destinazione`, `data_da`, `data_a` (AAAA-MM-GG),
`budget_max`, `tipo` (`libera`/`approvazione`), `categoria` (id), `posti_liberi=1`, `aperti=0`,
`ordina` (`data`/`prezzo`/`posti`), `pagina`, `limite`.

## Cose da sapere sullo schema

- **Reiscrizione**: la chiave di `iscrizione` e' (utente, viaggio). Chi ha una riga `annullata`
  o `rimossa` e vuole riiscriversi va aggiornato con `UPDATE`, un `INSERT` darebbe errore 1062.
  Decidete se un utente `rifiutato` puo' riprovare.
- L'organizzatore e' iscritto in automatico (trigger): il PHP **non** inserisce la sua iscrizione e
  lui non puo' uscire; per ritirarsi deve annullare il viaggio.
- Annullamento: `stato = 'annullato'` **e** `motivo_annullamento` valorizzato (c'e' un CHECK).
  Meglio annullare che cancellare il viaggio.
- Non c'e' un cron: il controllo "minimo non raggiunto alla scadenza" va fatto quando serve
  (es. all'apertura del dettaglio o con un metodo `chiudiScaduti()` chiamato dal router).
- Il DECIMAL del budget va convertito in numero (`(float)`) prima del JSON: vedi `ViaggioRepository::normalizza`.

## Test con Postman

Per le rotte protette fate prima `POST /auth/login` (body JSON `{"email": "...", "password": "..."}`):
Postman conserva il cookie di sessione. Nei body POST/PUT usate `Body > raw > JSON`.
