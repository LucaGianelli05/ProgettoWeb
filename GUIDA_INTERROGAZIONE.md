# UniTrip — Guida per l'interrogazione

Materiale di studio personale: non fa parte della consegna, quindi va tolto dallo zip.

I numeri di riga si riferiscono ai file attuali. Negli estratti di codice i commenti sono omessi. I commenti che proponiamo di aggiungere al codice sono elencati nella [sezione 15](#15-commenti-da-aggiungere-al-codice): **non sono ancora stati inseriti**.

Indice: [1. Struttura](#1-struttura-generale) · [2. Percorso di una richiesta](#2-il-percorso-di-una-richiesta) · [3. Router e helper](#3-router-e-helper) · [4. Controller e repository](#4-controller-e-repository) · [5. Database](#5-database) · [6. Login e sicurezza](#6-login-sessione-e-sicurezza) · [7. Funzionalità](#7-le-funzionalità-passo-per-passo) · [8. Frontend Vue](#8-frontend-vue) · [9. CSS](#9-css-e-mobile-first) · [10. Accessibilità](#10-accessibilità) · [11. Decisioni del gruppo](#11-decisioni-del-gruppo) · [12. Punti deboli](#12-punti-deboli-da-conoscere) · [13. Domande probabili](#13-domande-probabili) · [14. Modifiche dal vivo](#14-modifiche-dal-vivo) · [15. Commenti proposti](#15-commenti-da-aggiungere-al-codice)

**Se hai solo mezz'ora:** sezioni 2, 5.3, 6.3, 7.1, 8.3, 10.3 e 12.

---

## 1. Struttura generale

UniTrip ha due parti sullo stesso Apache: un **frontend** Vue 3 (una sola pagina HTML) e un **backend** PHP che espone un'API REST in JSON. Il frontend non tocca mai il database: chiede i dati all'API.

| Cartella o file | Cosa contiene |
|---|---|
| `index.html` | Unica pagina HTML: carica i CSS, Vue da CDN e `js/app.js` |
| `js/app.js` | Crea l'applicazione Vue e la monta in `#app` |
| `js/router.js` | Indirizzi delle pagine e controllo di chi può entrare |
| `js/auth.js` | Utente loggato, condiviso da tutti i componenti |
| `js/data.js` | Unico punto da cui partono le chiamate all'API |
| `js/views/` | Una vista per ogni pagina studente |
| `js/admin/` | Le tre pagine dell'amministratore |
| `js/components/` | Barre di navigazione |
| `api/index.php` | Router PHP: riceve tutte le richieste e sceglie il controller |
| `controllers/` | Leggono l'input, controllano i permessi, rispondono. **Nessun SQL** |
| `repositories/` | Tutte le query. **Nessuna conoscenza di HTTP** |
| `helpers/` | Funzioni comuni: risposta JSON, lettura del body, sessione |
| `config/database.php` | Connessione a MySQL |
| `database/` | Schema con vincoli e trigger, dati di prova |

**Perché dividere controller e repository:** ogni file ha un solo compito. Se cambia una query si tocca solo il repository, se cambia una regola o un messaggio si tocca solo il controller.

**Perché una sola pagina (SPA):** il browser carica l'HTML una volta sola. Quando si cambia pagina Vue sostituisce il contenuto di `<main>` senza ricaricare, e dal server arrivano solo i dati.

**Perché Vue da CDN e non con un build (Vite, npm):** è l'impostazione dei laboratori. Non serve installare niente: basta copiare la cartella in `htdocs`. Il prezzo è che senza internet Vue non si carica.

---

## 2. Il percorso di una richiesta

La domanda più probabile di tutte: *"cosa succede quando clicco su Partecipa?"*

```mermaid
sequenceDiagram
    participant V as DettaglioViaggio.js
    participant D as data.js
    participant R as api/index.php
    participant C as IscrizioneController
    participant P as IscrizioneRepository
    participant DB as MySQL
    V->>V: clic, pop-up, Conferma
    V->>D: iscrivitiViaggio(4)
    D->>R: POST ./api/viaggi/4/iscrizione + cookie di sessione
    R->>C: iscriviti(4)
    C->>C: loggato? non admin? viaggio attivo? iscrizioni aperte?
    C->>P: inserisci(2, 4, 'confermata')
    P->>DB: INSERT (prepared statement)
    DB->>DB: trigger: ci sono ancora posti?
    DB-->>P: ok
    C->>C: crea la notifica per l'organizzatore
    C-->>D: 201 {"stato": "confermata"}
    V->>D: caricaViaggio(4)
    D-->>V: viaggio aggiornato, Vue ridisegna
```

In parole:

1. Il pulsante chiama `partecipa()`, che apre il pop-up. Solo "Conferma" chiama `confermaPartecipazione()` (`js/views/DettaglioViaggio.js:120-133`).
2. `iscrivitiViaggio(id)` in `js/data.js:181-183` esegue la `fetch`. Il browser aggiunge da solo il cookie di sessione.
3. `api/.htaccess` manda la richiesta a `api/index.php`, che legge metodo e percorso e chiama `iscriviti(4)`.
4. Il controller prende l'utente **dalla sessione**, fa i controlli e chiama il repository.
5. Il trigger nel database fa l'ultimo controllo: se i posti sono finiti blocca l'inserimento.
6. La vista **ricarica il viaggio dal server**. Non calcola da sola i posti rimasti: potrebbe sbagliare se nel frattempo si è iscritto qualcun altro.

---

## 3. Router e helper

### 3.1 Un solo ingresso

`api/.htaccess:1-3`

```apache
Options -MultiViews
RewriteEngine On
RewriteRule ^(.*)$ index.php [QSA,L]
```

**Cosa:** qualunque indirizzo sotto `/api/` viene passato a `index.php`. `MultiViews` è spento perché altrimenti Apache proverebbe a indovinare un file dal nome. `L` ferma le regole, `QSA` conserva la query string (`?ricerca=...`).

**Perché:** indirizzi puliti (`/api/viaggi/3` invece di `viaggi.php?id=3`) e un solo posto per sessione, connessione ed errori.

### 3.2 Ricavare la risorsa

`api/index.php:33-44`

```php
$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$base = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])), '/');
```

**Cosa:** `$path` è l'indirizzo senza query string (`/ProgettoWeb/api/viaggi/3`), `$base` è la cartella (`/ProgettoWeb/api`). Togliendo la base resta la risorsa: `viaggi/3`.

**Perché calcolare la base:** il progetto funziona anche se la cartella cambia nome.

### 3.3 Il routing

`api/index.php:105-109`

```php
} elseif (preg_match('#^viaggi/(\d+)$#', $resource, $matches)) {
    $id = (int) $matches[1];
    if ($method === 'GET') $viaggioController->show($id);
    else metodoNonConsentito('GET');
```

**Cosa:** la coppia *metodo + percorso* sceglie il metodo del controller. `(\d+)` cattura l'id, che finisce in `$matches[1]`. `^` e `$` obbligano a far combaciare tutto il percorso, così `viaggi/3/annulla` non entra qui.

**Perché `#` e non `/` come delimitatore:** il percorso contiene già `/`, che andrebbe scritto ogni volta `\/`.

**Perché 405 e non 404:** se la risorsa esiste ma il metodo è sbagliato, lo standard HTTP prevede 405 con l'header `Allow` che elenca i metodi validi (`api/index.php:26-30`).

**Verbi usati:** GET legge, POST crea o esegue un'azione, PUT modifica, DELETE toglie.

### 3.4 Gestione degli errori

Tutto il routing è dentro un `try`. Le eccezioni del database arrivano in un solo `catch`, che le traduce in un codice HTTP.

`api/index.php:166-181`

```php
} catch (mysqli_sql_exception $e) {
    $codice = $e->getCode();
    if ($codice === 1644) {
        ResponseHelper::error($e->getMessage(), 409);
    } elseif ($codice === 1062) {
        ResponseHelper::error('Valore già esistente', 409);
```

| Codice MySQL | Significato | Risposta |
|---|---|---|
| 1644 | Errore lanciato da un nostro trigger (`SIGNAL`) | 409 con il messaggio del trigger |
| 1062 | Valore duplicato (UNIQUE o chiave primaria) | 409 |
| 1406, 1451, 1452 | Testo troppo lungo, chiave esterna non valida | 400 |
| altri | Problema imprevisto | 500 generico |

**Perché le eccezioni esistono:** `mysqli_report(...)` in `config/database.php:4` dice a MySQLi di lanciarle. Senza quella riga, dopo ogni query bisognerebbe controllare a mano se è fallita.

**Perché un messaggio generico nel 500:** i dettagli (nomi di tabelle, query) aiuterebbero chi vuole attaccare il sito.

**Codici HTTP usati nel progetto:**

| Codice | Quando |
|---|---|
| 200 / 201 / 204 | Ok / creato / ok senza contenuto |
| 400 | Dati non validi |
| 401 | Non hai fatto il login |
| 403 | Hai fatto il login ma non hai il permesso |
| 404 | La risorsa non esiste |
| 405 | Metodo non previsto |
| 409 | Conflitto con lo stato attuale: già iscritto, viaggio pieno, email già usata |
| 500 | Errore del server |

### 3.5 Gli helper

Sono classi con soli metodi **statici**: non hanno dati propri, quindi si chiamano senza creare un oggetto (`ResponseHelper::json(...)`).

- **`ResponseHelper`**: imposta il codice, l'header `Content-Type` e stampa il JSON. `error()` può aggiungere `campi`, cioè gli errori dei singoli input.
- **`RequestHelper`**: `jsonBody()` legge `php://input`, `testo()` ripulisce una stringa, `dataValida()` controlla una data.
- **`AuthHelper`**: l'unico che legge l'utente dalla sessione.

**Perché `php://input` e non `$_POST`:** `$_POST` viene riempito solo dai form HTML classici. Noi inviamo JSON, quindi leggiamo il corpo grezzo e usiamo `json_decode(..., true)`, che restituisce un array associativo.

**Perché `checkdate()` dopo la regex:** la regex controlla solo la forma. `2027-02-30` ha la forma giusta ma non esiste.

---

## 4. Controller e repository

### 4.1 Come si collegano

`api/index.php:47-55`

```php
$utenteRepository = new UtenteRepository($db);
$viaggioRepository = new ViaggioRepository($db);
```

**Cosa:** `index.php` crea la connessione, la passa ai repository, e passa i repository ai controller tramite il costruttore.

**Perché:** esiste una sola connessione per richiesta e ogni classe dichiara di cosa ha bisogno. `IscrizioneController` ne riceve tre (iscrizioni, viaggi, notifiche) perché usa tutte e tre le tabelle.

### 4.2 Lo schema fisso di un controller

Tutti i metodi seguono lo stesso ordine:

1. C'è un utente? Se no, **401**.
2. La risorsa esiste? Se no, **404**.
3. L'utente ha il permesso? Se no, **403**.
4. I dati sono validi? Se no, **400**.
5. Lo stato lo consente? Se no, **409** (o 400 per le date).
6. Chiama il repository e risponde.

Dopo ogni errore c'è `return`: senza, il metodo continuerebbe e risponderebbe due volte.

### 4.3 Prepared statement

`repositories/IscrizioneRepository.php:12-24`

```php
$stmt = $this->db->prepare(
    'SELECT stato, data_richiesta
     FROM iscrizione
     WHERE id_utente = ? AND id_viaggio = ?'
);
$stmt->bind_param('ii', $idUtente, $idViaggio);
$stmt->execute();
$iscrizione = $stmt->get_result()->fetch_assoc();
```

**Cosa:** la query parte con dei segnaposto `?`. I valori si collegano dopo, con il tipo: `i` intero, `s` stringa, `d` decimale.

**Perché:** struttura e dati viaggiano separati, quindi un valore come `' OR 1=1 --` resta un testo qualsiasi. È la difesa dalla **SQL injection**.

**Perché in `getAll()` c'è `query()` senza `prepare`:** quella query non contiene nessun valore dell'utente, quindi non c'è niente da proteggere.

### 4.4 FROM con virgole

`repositories/ViaggioRepository.php:34-37`

```sql
FROM viaggio v, utente u, iscrizione i
WHERE v.id_organizzatore = u.id
  AND i.id_viaggio = v.id
  AND i.stato = 'confermata'"
```

**Cosa:** è un join interno scritto con le virgole. Le condizioni di collegamento stanno nel `WHERE`. È lo stile visto a lezione e il risultato è identico a `INNER JOIN ... ON`.

**Rischio da conoscere:** dimenticando una condizione si ottiene il prodotto cartesiano, cioè ogni riga combinata con tutte le altre.

**Perché nessun viaggio si perde:** un join interno esclude i viaggi senza iscrizioni, ma l'organizzatore è sempre iscritto (trigger, sezione 5.3).

**Perché le categorie sono in una sottoquery (`categorieSql`, righe 12-17):** se unissimo anche `viaggio_categoria` nel `FROM`, un viaggio con due categorie raddoppierebbe le righe e `COUNT(i.id_utente)` conterebbe il doppio dei partecipanti.

### 4.5 Transazioni

`repositories/ViaggioRepository.php:98-103`

```php
    $this->db->commit();
    return $id;
} catch (Exception $e) {
    $this->db->rollback();
    throw $e;
}
```

**Cosa:** creare un viaggio significa scrivere in due tabelle (`viaggio` e `viaggio_categoria`). O riescono entrambe o nessuna.

**Verificato:** inviando una categoria inesistente si riceve 400 e il numero di viaggi nel database non cambia.

**Perché `throw $e` dopo il rollback:** il repository annulla le scritture, ma è `index.php` a decidere cosa rispondere.

**Dove altro:** aggiornamento del profilo con interessi (`repositories/UtenteRepository.php:75-101`) e annullamento con notifiche (`repositories/ViaggioRepository.php:172-210`).

### 4.6 Validazione di un nuovo viaggio

`controllers/ViaggioController.php:143-257` è il metodo più lungo. Raccoglie **tutti** gli errori in `$errori` e li restituisce insieme, così l'utente non li scopre uno alla volta.

**Perché validare se lo fa già Vue:** il controllo nel browser serve alla comodità dell'utente e si aggira facilmente, per esempio con Postman. Quello che conta è quello del server.

**Tre livelli di controllo:** Vue (comodità), PHP (sicurezza), database con CHECK e trigger (ultima garanzia).

**Perché `is_int($max)` e non `is_numeric`:** dal JSON un numero arriva già come intero. `"4"` tra virgolette o `4.5` vengono rifiutati.

---

## 5. Database

### 5.1 Le tabelle

```mermaid
erDiagram
    UTENTE ||--o{ VIAGGIO : organizza
    UTENTE ||--o{ ISCRIZIONE : "partecipa"
    VIAGGIO ||--|{ ISCRIZIONE : riceve
    VIAGGIO ||--o{ VIAGGIO_CATEGORIA : ha
    CATEGORIA ||--o{ VIAGGIO_CATEGORIA : classifica
    UTENTE ||--o{ UTENTE_CATEGORIA : "è interessato"
    CATEGORIA ||--o{ UTENTE_CATEGORIA : interessa
    UTENTE ||--o{ NOTIFICA : riceve
    VIAGGIO |o--o{ NOTIFICA : riguarda
```

| Tabella | Chiave | Da ricordare |
|---|---|---|
| `utente` | `id` | `email` UNIQUE, solo l'hash della password, `ruolo` e `stato` ENUM |
| `viaggio` | `id` | `id_organizzatore` verso `utente`, `stato` attivo o annullato |
| `iscrizione` | (`id_utente`, `id_viaggio`) | Relazione molti a molti, con 5 stati |
| `categoria` | `id` | 10 categorie fisse |
| `viaggio_categoria` | (`id_viaggio`, `id_categoria`) | Molti a molti |
| `utente_categoria` | (`id_utente`, `id_categoria`) | Gli interessi del profilo |
| `notifica` | `id` | `letta` vero o falso |

**Perché la chiave di `iscrizione` è composta:** lo stesso utente non può avere due iscrizioni allo stesso viaggio, e lo garantisce il database. Per questo chi esce e rientra viene aggiornato con `UPDATE`: un secondo `INSERT` darebbe errore 1062.

**Perché ENUM e non un testo libero:** il database accetta solo i valori previsti, quindi un errore di battitura non può creare uno stato inesistente.

**Perché `viaggio_categoria` se nel form si sceglie una sola categoria:** lo schema permette più categorie per viaggio (i dati di prova le usano). Il form ne chiede una per semplicità.

### 5.2 I vincoli

`database/creazione_db.sql:53-60`

```sql
CONSTRAINT ck_date CHECK (data_fine >= data_inizio),
CONSTRAINT ck_scadenza CHECK (scadenza_iscrizioni < data_inizio),
```

**Cosa:** regole che valgono sempre, da qualunque parte arrivi la scrittura (PHP, phpMyAdmin, script).

**Regole ON DELETE:**

| Collegamento | Regola | Perché |
|---|---|---|
| viaggio → organizzatore | `RESTRICT` | Non si può cancellare un utente che ha viaggi |
| iscrizione → utente, viaggio | `CASCADE` | Un'iscrizione da sola non ha senso |
| notifica → viaggio | `SET NULL` | Il messaggio resta leggibile anche senza il viaggio |

**Indici:** `idx_isc_viaggio_stato (id_viaggio, stato)` serve alla query più frequente, "quanti confermati ha questo viaggio". `idx_notifica_utente` alle notifiche di un utente.

### 5.3 I trigger

| Trigger | Quando | Cosa fa |
|---|---|---|
| `trg_viaggio_ai` | dopo INSERT su `viaggio` | Iscrive l'organizzatore come confermato |
| `trg_viaggio_bu` | prima di UPDATE su `viaggio` | L'organizzatore non cambia, il massimo non scende sotto i confermati |
| `trg_iscrizione_bi` | prima di INSERT su `iscrizione` | Blocca se il viaggio è pieno |
| `trg_iscrizione_bu` | prima di UPDATE su `iscrizione` | Blocca se è pieno, l'organizzatore non può uscire |
| `trg_iscrizione_bd` | prima di DELETE su `iscrizione` | L'iscrizione dell'organizzatore non si cancella |

`ai` significa *after insert*, `bu` *before update*, `bd` *before delete*.

`database/creazione_db.sql:142-152`

```sql
IF NEW.stato = 'confermata' THEN
  SELECT max_partecipanti INTO v_max FROM viaggio
    WHERE id = NEW.id_viaggio LOCK IN SHARE MODE;
  SELECT COUNT(*) INTO v_occupati FROM iscrizione
    WHERE id_viaggio = NEW.id_viaggio AND stato = 'confermata' LOCK IN SHARE MODE;
  IF v_occupati >= v_max THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Viaggio completo';
  END IF;
END IF;
```

**Perché nel database e non in PHP:** in PHP faremmo "conta i posti" e poi "inserisci". Tra le due operazioni un'altra richiesta potrebbe prendere l'ultimo posto. Il trigger lavora dentro la stessa operazione di scrittura.

**`LOCK IN SHARE MODE`:** la lettura aspetta che finiscano le altre transazioni in corso su quelle righe, quindi vede anche un'iscrizione che qualcun altro sta confermando in quel momento.

**`SIGNAL`:** è il modo di lanciare un errore da un trigger. MySQL lo segnala come 1644 e `index.php` lo trasforma in 409.

**Verificato:** con un solo posto libero e due iscrizioni avviate insieme, in 25 prove su 25 ne è passata una sola. L'altra ha ricevuto "Viaggio completo".

**Perché un trigger per l'organizzatore:** è impossibile dimenticarsene. Il PHP non deve inserire quell'iscrizione, altrimenti sarebbe doppia.

---

## 6. Login, sessione e sicurezza

### 6.1 Registrazione

`controllers/AuthController.php:12-64`. Controlla i campi, porta l'email in minuscolo, verifica che non esista già, calcola l'hash e inserisce. Risponde 201 **senza** fare il login: l'utente torna al form di accesso.

`controllers/AuthController.php:59-60`

```php
$hash = password_hash($password, PASSWORD_DEFAULT);
$id = $this->repository->create($nome, $cognome, $email, $hash);
```

**Cosa:** `password_hash()` usa bcrypt con un sale casuale. Due utenti con la stessa password hanno hash diversi. L'hash contiene al suo interno algoritmo, costo e sale.

**Perché un hash e non una cifratura:** una cifratura si può invertire con la chiave, un hash no. Nemmeno noi possiamo leggere le password.

**Perché non SHA-256 o MD5:** sono pensati per essere veloci, quindi si possono provare miliardi di password al secondo. Bcrypt è lento apposta.

**Perché massimo 72 caratteri:** bcrypt ignora tutto quello che viene dopo il 72° byte.

### 6.2 Login

`controllers/AuthController.php:88-98`

```php
if ($utente === null || !password_verify($password, $utente['password_hash'])) {
    ResponseHelper::error('Email o password errate', 401);
    return;
}
```

**Perché lo stesso messaggio nei due casi:** un messaggio "email inesistente" permetterebbe di scoprire chi è iscritto.

**Perché `unset($utente['password_hash'])`:** l'hash serve solo al confronto. Va tolto prima di salvare l'utente in sessione e di rispondere.

### 6.3 La sessione

`api/index.php:22-23`

```php
session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
session_start();
```

**Come funziona:** al login PHP crea un file sul server con i dati dell'utente e manda al browser un cookie `PHPSESSID` che contiene solo un identificativo casuale. A ogni richiesta il browser rimanda il cookie, PHP ritrova il file e riempie `$_SESSION`.

- **`httponly`**: JavaScript non può leggere il cookie. Uno script malevolo non può rubarlo.
- **`samesite=Lax`**: il cookie non parte con le richieste POST, PUT e DELETE che arrivano da altri siti. È la nostra difesa dal **CSRF**.
- **`session_regenerate_id(true)`** (`helpers/AuthHelper.php:27`): dopo il login l'identificativo cambia. Se qualcuno ne aveva imposto uno prima (*session fixation*), non gli serve più.

**Perché sessioni e non JWT:** frontend e backend sono sulla stessa origine, quindi il cookie basta e il logout è immediato: si cancella la sessione sul server. Un JWT resta valido fino alla scadenza. È utile con app mobili o API su domini diversi, non qui.

**Quanto dura:** il cookie finisce quando si chiude il browser. Sul server i dati possono essere eliminati dopo 24 minuti senza richieste (`session.gc_maxlifetime`, valore standard).

### 6.4 `auth/me`

Dopo un aggiornamento della pagina le variabili JavaScript si perdono, ma il cookie resta. `GET /auth/me` dice al frontend chi è loggato, oppure `null`. Rilegge l'utente dal database, quindi se è stato bloccato la sessione viene chiusa (`controllers/AuthController.php:119-123`).

### 6.5 L'identità viene sempre dalla sessione

`controllers/ViaggioController.php:68`: `$data['id_organizzatore'] = $idUtente;`

**Perché:** se accettassimo l'id dal body, chiunque potrebbe creare viaggi a nome di altri cambiando un numero.

### 6.6 Attacchi e difese

| Attacco | Difesa | Dove |
|---|---|---|
| SQL injection | Prepared statement | Tutti i repository |
| XSS | `{{ }}` di Vue trasforma `<` in testo. Non usiamo mai `v-html` | Tutte le viste |
| Link `javascript:` nella foto | Solo `http` e `https` | `controllers/ViaggioController.php:217` |
| CSRF | Cookie `SameSite=Lax` | `api/index.php:22` |
| Furto della sessione | Cookie `HttpOnly`, id rigenerato al login | `helpers/AuthHelper.php:27` |
| Password rubate dal database | Hash bcrypt con sale | `controllers/AuthController.php:59` |
| Usare le API da admin senza esserlo | `verificaAdmin()` in ogni metodo | `controllers/AdminController.php:16-31` |
| Agire al posto di un altro utente | Id preso dalla sessione | `helpers/AuthHelper.php:16-23` |

---

## 7. Le funzionalità passo per passo

### 7.1 Gli stati di un'iscrizione

```mermaid
stateDiagram-v2
    [*] --> confermata: iscrizione libera
    [*] --> in_attesa: su approvazione
    in_attesa --> confermata: organizzatore accetta
    in_attesa --> rifiutata: organizzatore rifiuta
    in_attesa --> annullata: ritira la richiesta
    confermata --> annullata: esce dal viaggio
    confermata --> rimossa: admin rimuove
    annullata --> confermata: rientra (libera)
    annullata --> in_attesa: rientra (approvazione)
    rifiutata --> [*]
    rimossa --> [*]
```

**Regola chiave:** da `annullata` si può tornare (è uscito da solo), da `rifiutata` e `rimossa` no (lo ha deciso qualcun altro).

**Perché non cancelliamo la riga:** resta lo storico, e possiamo distinguere chi è uscito da chi è stato rifiutato.

### 7.2 Partecipare

`controllers/IscrizioneController.php:44-57`

```php
$iscrizione = $this->repository->getIscrizione($idUtente, $idViaggio);
if ($iscrizione === null) {
    $this->repository->inserisci($idUtente, $idViaggio, $nuovoStato);
} elseif ($iscrizione['stato'] === 'annullata') {
    $this->repository->aggiornaStato($idUtente, $idViaggio, $nuovoStato);
```

**Cosa:** mai iscritto → INSERT. Era uscito → UPDATE. Già iscritto, rifiutato o rimosso → 409.

Poi crea una notifica per l'organizzatore (righe 60-67), con un testo diverso per iscrizione e richiesta.

### 7.3 Uscire

`controllers/IscrizioneController.php:73-103`. L'organizzatore non può uscire (403). Chi è confermato può uscire fino a una settimana prima. Chi è solo in attesa può ritirare la richiesta anche dopo, perché non occupa un posto.

### 7.4 Accettare o rifiutare

`controllers/IscrizioneController.php:107-147`. Solo l'organizzatore di **quel** viaggio. Se accetta quando i posti sono finiti, il trigger risponde "Viaggio completo".

Le richieste sono incluse nel dettaglio del viaggio solo se chi chiede è l'organizzatore (`controllers/ViaggioController.php:39-43`): gli altri ricevono un elenco vuoto, non un elenco nascosto con il CSS.

### 7.5 Creare un viaggio

1. Il form chiede le date come GG/MM/AAAA. `convertiData()` le trasforma in AAAA-MM-GG (`js/views/CreaViaggio.js:82-98`).
2. `pubblicaViaggio()` controlla i campi e apre il pop-up di riepilogo.
3. `confermaCreazione()` invia il viaggio.
4. PHP ricontrolla tutto e calcola la scadenza: partenza meno 7 giorni.
5. Il repository inserisce viaggio e categoria in una transazione. Il trigger iscrive l'organizzatore.

**Perché le date scritte a mano e non `<input type="date">`:** il formato mostrato da `type="date"` dipende dalla lingua del browser. Con un testo GG/MM/AAAA tutti vedono lo stesso formato.

**Il trucco in `convertiData`:** `new Date(2027, 1, 31)` non dà errore, diventa il 3 marzo. Se giorno o mese cambiano, la data non esisteva.

### 7.6 Annullare un viaggio

`repositories/ViaggioRepository.php:193-200`

```php
"INSERT INTO notifica (id_utente, id_viaggio, tipo, testo)
 SELECT i.id_utente, i.id_viaggio, 'viaggio_annullato', ?
 FROM iscrizione i
 WHERE i.id_viaggio = ?
   AND i.stato IN ('confermata', 'in_attesa')
   AND i.id_utente <> ?"
```

**Cosa:** una sola query crea una notifica per ogni iscritto, tranne chi ha annullato.

**Perché `INSERT ... SELECT` e non un ciclo in PHP:** una query invece di tante.

**Chi può:** l'organizzatore o un amministratore, con un motivo obbligatorio e solo prima della partenza. Il viaggio non viene cancellato: cambia stato e resta visibile a chi partecipava.

### 7.7 Il minimo di partecipanti

`annullaSottoMinimo()` (`repositories/ViaggioRepository.php:214-229`) cerca i viaggi con iscrizioni chiuse e meno confermati del minimo, e li annulla.

**Perché viene chiamato a ogni richiesta (`api/index.php:69`):** non abbiamo un cron, cioè un programma che parte da solo a orari fissi. Così il primo utente che apre il sito dopo la scadenza fa partire il controllo, e nessuno vede mai un dato vecchio.

**Costo:** una query in più per richiesta. Con pochi viaggi è trascurabile. In produzione useremmo un cron notturno.

### 7.8 Notifiche

- Si creano in due casi: viaggio annullato (agli iscritti) e nuova iscrizione o richiesta (all'organizzatore).
- `Navbar.js` le ricarica a ogni cambio pagina e dopo il login (`js/components/Navbar.js:21-33`).
- Il numero sulla campanella conta quelle non lette. Aprendo l'elenco si azzera e `PUT /notifiche/lette` le segna sul server.

**Perché non arrivano in tempo reale:** servirebbero WebSocket o richieste a intervalli. Per un sito di viaggi basta aggiornarle quando si cambia pagina.

### 7.9 Profilo

Gli interessi sono categorie. Al salvataggio si cancellano tutti e si reinseriscono quelli scelti, in transazione (`repositories/UtenteRepository.php:73-102`). È più semplice che calcolare quali aggiungere e quali togliere.

Dopo il salvataggio si aggiornano sia la sessione (`controllers/UtenteController.php:93`) sia `auth.utente` (`js/views/Profilo.js:111`), così le iniziali nella navbar cambiano subito.

### 7.10 I miei viaggi

`GET /me/viaggi` restituisce due liste: `partecipo` e `organizzo`. La vista le unisce, divide i viaggi in "In programma" e "Conclusi e annullati" e mostra quanti giorni mancano alla prossima partenza (`js/views/ImieiViaggi.js:122-142`).

### 7.11 Area amministratore

- **Dashboard**: tre numeri e gli ultimi 5 viaggi.
- **Utenti**: ricerca, filtro per ruolo, blocco e riattivazione. Un admin non può bloccare se stesso né altri admin (`controllers/AdminController.php:95-105`).
- **Viaggi**: ricerca e filtri, elenco partecipanti, rimozione di un partecipante, annullamento con motivo.

**I filtri facoltativi in una sola query:** `repositories/UtenteRepository.php:119-125`

```sql
WHERE (
    ? = ''
    OR nome LIKE ?
    OR cognome LIKE ?
    OR email LIKE ?
)
AND (? = '' OR ruolo = ?)
```

**Cosa:** se il filtro è vuoto, `? = ''` è vero e la condizione non esclude niente. Così non serve costruire la query a pezzi.

**Perché qui i filtri li fa il server e in Esplora no:** gli utenti possono essere tanti e la ricerca parte con un pulsante. In Esplora i viaggi aperti sono pochi e filtrarli nel browser rende la ricerca immediata mentre si scrive.

---

## 8. Frontend Vue

### 8.1 Avvio

`js/app.js:59-65`

```js
try {
    await ripristinaSessione();
} catch (e) {
    console.error('Errore nel ripristino della sessione:', e);
}

createApp(App).use(router).mount('#app');
```

**Cosa:** prima si chiede al server chi è loggato, poi si mostra l'applicazione.

**Perché in quest'ordine:** altrimenti un utente già loggato vedrebbe per un attimo il pulsante "Accedi".

`await` fuori da una funzione è permesso perché `app.js` è un modulo (`type="module"` in `index.html:29`).

### 8.2 Com'è fatta una vista (Options API)

| Sezione | A cosa serve | Esempio |
|---|---|---|
| `data()` | Le variabili della pagina | `viaggi: []`, `caricamento: true` |
| `computed` | Valori calcolati da altri, ricalcolati solo quando serve | `viaggiFiltrati` |
| `methods` | Funzioni chiamate dai clic | `resetFiltri()` |
| `watch` | Codice che parte quando una variabile cambia | apertura dei pop-up |
| `mounted()` | Codice che parte quando la pagina è pronta | caricamento dei dati |
| `template` | L'HTML | |

**Perché `data()` è una funzione:** ogni volta che il componente viene creato riceve dati nuovi, non condivisi.

**`computed` o `methods`?** Una computed viene memorizzata: si ricalcola solo se cambia un dato che usa.

**Lo schema di ogni caricamento:** `caricamento = true`, `try` con la richiesta, `catch` che riempie `errore`, `finally` che rimette `caricamento = false`. Il `finally` viene eseguito in ogni caso, quindi la pagina non resta bloccata su "Caricamento...".

**Direttive usate:**

| Direttiva | Significato |
|---|---|
| `v-if` / `v-else-if` / `v-else` | L'elemento esiste nella pagina solo se la condizione è vera |
| `v-show` | L'elemento esiste sempre, viene nascosto con il CSS |
| `v-for` con `:key` | Ripete un elemento. La chiave aiuta Vue a riconoscere ogni riga |
| `v-model` | Collega un campo a una variabile, nei due sensi |
| `:attributo` | Attributo con valore calcolato |
| `@click`, `@submit.prevent` | Evento. `.prevent` evita il ricaricamento della pagina |

### 8.3 Il router e la guardia

`js/router.js:131-174` viene eseguita prima di ogni cambio pagina.

```js
if (!auth.utente) {
    return {
        name: 'login',
        query: { redirect: to.fullPath }
    };
}
```

**Cosa:** ogni rotta ha dei `meta` (`requiresAuth`, `requiresStudent`, `requiresAdmin`). Se la pagina è protetta la guardia ricontrolla la sessione sul server, poi il ruolo. Chi non è loggato va al login, che dopo l'accesso lo riporta alla pagina richiesta (`js/views/Login.js:78-79`).

**Questa è sicurezza?** No, è comodità. Il codice JavaScript si può modificare dal browser. La sicurezza vera sono i controlli 401 e 403 nel PHP.

**Perché l'indirizzo contiene `#` (`createWebHashHistory`):** la parte dopo `#` non viene mandata al server. Aggiornando la pagina Apache trova sempre `index.html`. Senza `#` servirebbe una regola in più in `.htaccess`.

### 8.4 `data.js`: un solo punto per le API

`js/data.js:15-20`

```js
if (!risposta.ok) {
    const errore = new Error((dati && dati.errore) || 'Errore HTTP: ' + risposta.status);
    errore.status = risposta.status;
    errore.campi = (dati && dati.campi) || null;
    throw errore;
}
```

**Perché serve:** `fetch` non considera un errore una risposta 404 o 500. Fallisce solo se manca la rete. Qui trasformiamo le risposte negative in eccezioni, così le viste usano un normale `try/catch`.

**`adattaViaggio()`** (`js/data.js:106-159`) converte i nomi delle colonne (`budget_indicativo`) nei nomi usati dalle viste (`prezzo`) e prepara etichette e date. Se cambia una colonna si modifica solo qui.

**Perché tanti `Number(...)`:** con `query()` MySQLi restituisce i numeri come testo (`"2"`), con i prepared statement come numeri (`2`). Convertendoli sempre, i confronti con `===` funzionano in entrambi i casi.

**Perché `cache: 'no-store'`:** il browser non deve riusare una risposta vecchia, per esempio il numero dei posti.

### 8.5 `auth.js`: stato condiviso

`js/auth.js:4`

```js
export const auth = Vue.reactive({ utente: null });
```

**Cosa:** un oggetto reattivo importato da più componenti. Quando `auth.utente` cambia, navbar e pagine si aggiornano da sole.

**Perché non Pinia o Vuex:** per un solo dato condiviso basta un oggetto reattivo, senza aggiungere librerie.

**Perché non `localStorage`:** i dati salvati lì restano anche quando la sessione è scaduta e si possono modificare a mano. Chi è loggato lo decide il server.

### 8.6 Esplora: filtri con una computed

`js/views/Esplora.js:34-51`. `filter()` crea un **nuovo** array e lascia intatto quello originale. Per questo cancellando la ricerca i viaggi ricompaiono senza una nuova richiesta al server.

I viaggi pieni arrivano dal server ma vengono esclusi qui, con `viaggio.postiLiberi > 0`.

### 8.7 Dettaglio: osservare l'id

`js/views/DettaglioViaggio.js:22-26`

```js
watch: {
    '$route.params.id': {
        immediate: true,
        handler: 'carica'
    },
```

**Perché non `mounted()`:** passando da un viaggio all'altro (per esempio da una notifica) Vue riusa lo stesso componente e `mounted()` non riparte. Osservando l'id, il caricamento parte ogni volta. `immediate: true` lo fa partire anche la prima.

**La catena di `v-if`** (`js/views/DettaglioViaggio.js:457-555`) mostra un solo blocco alla volta, in quest'ordine: annullato, organizzatore, confermato, in attesa, rifiutato, rimosso, admin, può iscriversi, altrimenti "Nessun posto" o "Iscrizioni chiuse". L'ordine conta: vince la prima condizione vera.

### 8.8 I pop-up

`js/views/DettaglioViaggio.js:28-37`

```js
'mostraConfermaPartecipazione'(aperta) {
    if (aperta) {
        this.$nextTick(() => {
            this.$refs.dialogConfermaPartecipazione?.showModal();
            this.$refs.pulsanteAnnullaPartecipazione?.focus();
        });
    } else if (this.$refs.dialogConfermaPartecipazione?.open) {
        this.$refs.dialogConfermaPartecipazione.close();
    }
},
```

**Cosa:** il pulsante cambia solo una variabile. Il `watch` se ne accorge e apre o chiude il `<dialog>`.

- **`$refs`**: dà accesso all'elemento HTML vero, perché `showModal()` è un metodo del browser e non di Vue.
- **`$nextTick`**: aspetta che Vue abbia finito di aggiornare la pagina.
- **`?.`** (optional chaining): se l'elemento non esiste l'istruzione viene saltata invece di dare errore. Può succedere se si cambia pagina proprio in quel momento.
- **`@cancel.prevent`**: `cancel` è l'evento del tasto Esc. Lo blocchiamo e chiudiamo cambiando la variabile, così variabile e pop-up restano sempre d'accordo.

**Perché `<dialog>` e non un `div`:** `showModal()` fa da solo ciò che un `div` richiederebbe a mano. Tiene il focus dentro il pop-up, rende inattiva la pagina sotto, chiude con Esc e riporta il focus sul pulsante di partenza.

**Perché non `confirm()`:** non si può personalizzare nell'aspetto. Lo usiamo ancora in un punto (vedi punti deboli).

### 8.9 Il video della Home

È decorativo, senza audio, e si ripete come una GIF. Parte da solo solo se l'utente non ha chiesto meno animazioni nel sistema operativo (`js/views/Home.js:107-112`). Si può mettere in pausa cliccandolo. `catch(() => {})` serve perché il browser può rifiutare la riproduzione automatica: in quel caso il video resta fermo, senza errori.

---

## 9. CSS e mobile first

**Mobile first:** le regole di base sono per il telefono. Le `@media (min-width: ...)` aggiungono quello che serve sugli schermi più grandi.

| Elemento | Telefono | Computer |
|---|---|---|
| Navigazione | Barra fissa in basso (`css/bottom-nav.css:7-25`) | Link in alto, la barra sparisce da 768px |
| Riepilogo del viaggio | Fisso sopra la barra (`css/DettaglioViaggio.css:205-219`) | Colonna laterale `sticky` da 900px |
| Form di creazione | Una colonna | Più colonne da 600px |

**`fixed` e `sticky`:** un elemento `fixed` resta fermo rispetto allo schermo. Uno `sticky` scorre con la pagina finché non raggiunge il bordo indicato, poi si ferma.

**Variabili CSS** (`css/style.css:17-60`): colori, font e raggi sono definiti una volta in `:root` e usati con `var(--color-primary)`. Per cambiare il verde del sito basta una riga.

**Perché `rem` e non `px` per i testi:** `1rem` è la dimensione del testo scelta dall'utente nel browser (16px di base). Se la ingrandisce, tutto il sito si adatta. Con i `px` resterebbe uguale.

**`clamp(1.75rem, 4vw, 2.25rem)`:** minimo, valore ideale, massimo. Il titolo cresce con lo schermo ma resta entro due limiti.

**Flexbox o Grid:** flexbox per allineare elementi in una direzione (navbar, pulsanti), grid per griglie e colonne (form, dettaglio).

**Un file CSS per pagina:** si trova subito la regola da cambiare. Le classi hanno un prefisso (`.trip-`, `.create-`, `.admin-`) per non entrare in conflitto, perché i CSS vengono caricati tutti insieme.

---

## 10. Accessibilità

Obiettivo: **WCAG 2.1 livello AA**.

### 10.1 Cosa c'è nel codice

| Requisito | Come lo rispettiamo |
|---|---|
| Struttura | `header`, `nav`, `main`, un solo `h1` per pagina, titoli in ordine |
| Lingua e titolo | `<html lang="it">`, titolo diverso per pagina (`js/router.js:181-200`) |
| Campi | Ogni campo ha la sua `<label>`, gli errori sono collegati con `aria-describedby` |
| Messaggi | `role="alert"` per gli errori (letti subito), `role="status"` per gli avvisi |
| Tastiera | Pulsanti e link veri, focus sempre visibile (`css/style.css:147-154`), Esc chiude menu e pop-up |
| Menu a comparsa | `aria-expanded` e `aria-controls` sul pulsante |
| Icone | `aria-hidden="true"` se decorative, `aria-label` sui pulsanti con la sola icona |
| Contrasto | Testo grigio su sfondo 5,28:1 (minimo 4,5). Bordo dei campi 3,87:1 (minimo 3) |
| Zoom | Nessuno scorrimento orizzontale della pagina a 320px |
| Movimento | `prefers-reduced-motion` toglie animazioni e avvio del video |
| Tabelle | `<th scope="col">` |

**Perché `aria-label="Accetta Giulia Bianchi"` sul pulsante "Accetta":** chi usa un lettore di schermo e salta da un pulsante all'altro sentirebbe solo "Accetta, Accetta, Accetta". Il testo visibile deve comunque essere contenuto nell'etichetta (WCAG 2.5.3).

**Regola d'oro di ARIA:** se esiste un elemento HTML adatto si usa quello. ARIA serve solo dove l'HTML non basta.

### 10.2 Come è stato controllato

Controlli del 30 dicembre 2026 su 24 schermate (visitatore, studente, organizzatore, admin, con menu e pop-up aperti):

| Controllo | Prima | Dopo |
|---|---|---|
| MAUVE++ errori, desktop | 8 | **0** |
| MAUVE++ avvisi, desktop | 211 | 136 |
| MAUVE++ errori, smartphone | – | **0** |
| axe-core (prima solo a 1280px, dopo anche a 320px) | 2 tipi di errore | **0** |
| Tastiera: Tab, Invio, Esc, ritorno del focus | – | ok sui pop-up di creazione e partecipazione |

Il validatore HTML del W3C **non** è stato eseguito: il servizio online non era disponibile. Va fatto prima della consegna. Conviene anche rifare di persona un controllo con MAUVE++, per saperlo mostrare.

### 10.3 Errori e avvisi: vanno tolti tutti?

**No.** Gli **errori** devono essere zero: sono violazioni sicure. Gli **avvisi** (*warning*) sono punti che lo strumento non sa giudicare da solo e che una persona deve controllare. Dopo il controllo l'avviso può restare, purché si sappia spiegare perché.

Togliere tutti gli avvisi può persino peggiorare il sito. Per esempio, per eliminare ARIA11 bisognerebbe scrivere `<main role="main">`, che il validatore W3C segnala come ridondante.

**Avvisi ridotti perché avevano ragione:**

| Avviso | Cosa diceva | Cosa è cambiato |
|---|---|---|
| C12, C13, C14 | Testi in `px` | Tutti in `rem`, minimo 12px |
| C28 | Contenitori di testo a misura fissa | Cerchi e avatar in `rem` |
| C21 | Interlinea sotto 1,5 | Portata a 1,5 |

**Avvisi rimasti, con il motivo:**

| Avviso | Perché può restare |
|---|---|
| F96 | Chiede di confrontare `aria-label` e testo visibile. Controllati: l'etichetta contiene sempre il testo |
| ARIA11 | Suggerisce i `role` dei landmark, ma `main`, `nav` e `header` li hanno già |
| ARIA5 | Chiede di verificare gli attributi ARIA. Sono corretti |
| C28, C21 (pochi) | Icone del menu admin (un solo simbolo), un'etichetta nascosta per lettori di schermo (1px voluto) e scritte di una sola riga |
| H67, F30 | Immagini con `alt=""`: sono decorative, il titolo del viaggio è accanto |
| H73 | Chiede `summary` nelle tabelle, attributo superato in HTML5 |
| G166, H95, H96 | Chiedono audio e sottotitoli per il video, che è muto e decorativo |
| G162 | Etichetta della casella a destra: è la posizione corretta per una checkbox |
| G199 | Chiede un messaggio dopo l'invio del form: c'è |

### 10.4 Correzioni che nessuno strumento aveva segnalato

Utili se chiedono *"basta uno strumento automatico?"*. No: questi tre problemi sono stati trovati solo guardando.

1. A 320px, in due pop-up, un pulsante usciva dal bordo. Ora i pulsanti vanno a capo (`flex-wrap: wrap`).
2. Il contorno del focus nel pop-up di creazione era arancione su bianco, contrasto 2,1:1. Ora è verde, 7,75:1.
3. Il campo "motivo" dell'admin aveva `outline: none`, quindi il focus si vedeva appena.

**L'errore segnalato da MAUVE++** era il titolo bianco sulla foto del viaggio. Il velo scuro era scritto con `background`, ora con `background-image` (`css/DettaglioViaggio.css:651-656`). L'aspetto è identico. Il contrasto calcolato a mano, anche su una foto tutta bianca, è circa 7:1.

---

## 11. Decisioni del gruppo

| Aspetto | Scelta | Motivo |
|---|---|---|
| Modifica di un viaggio | Non esiste: si annulla e se ne crea uno nuovo | Chi si è iscritto ha accettato quelle date e quel prezzo |
| Chiusura delle iscrizioni | Una settimana prima, automatica | Il gruppo sa in tempo se si parte |
| Uscita da un viaggio | Fino a una settimana prima | Dopo, gli altri contano su di te |
| Minimo non raggiunto | Il viaggio si annulla da solo | Nessuno resta in un viaggio che non parte |
| Rifiutato o rimosso | Non può riprovare | È una decisione dell'organizzatore o dell'admin |
| Admin | Non crea e non partecipa | Gestisce il servizio, non lo usa |
| Blocco | Solo studenti, reversibile | Nessun dato viene cancellato |
| Foto | Solo un link | Niente caricamento di file, quindi niente controlli su file pericolosi |
| Foto mancante o link rotto | Illustrazione in base alla categoria | La pagina resta curata |
| Notifiche | Solo dentro il sito | Nessun server email da configurare |
| Email | Solo `@studio.unibo.it` | Il servizio è per studenti Unibo |
| Conferma prima delle azioni importanti | Pop-up | Evita clic sbagliati |

---

## 12. Punti deboli da conoscere

Meglio dirli per primi che farseli trovare.

1. **Una richiesta si può accettare anche su un viaggio annullato.** `decidi()` non controlla lo stato del viaggio e il pulsante resta visibile all'organizzatore. Non ha effetti pratici, perché il viaggio resta annullato, ma è un controllo mancante. La correzione è l'esercizio 1 della [sezione 14](#14-modifiche-dal-vivo).

2. **L'email non viene verificata.** Controlliamo solo che finisca con `@studio.unibo.it`: chiunque può scriverne una inventata. Rimedio: inviare un link di conferma, oppure usare il login di ateneo.

3. **Nessun limite ai tentativi di login.** Si possono provare molte password di seguito. Rimedio: contare i tentativi falliti e bloccare per qualche minuto.

4. **Un utente bloccato con la sessione aperta può continuare** finché il sito non richiama `auth/me`, cioè finché non apre una pagina protetta o aggiorna. Rimedio: ricontrollare lo stato in `AuthHelper` a ogni richiesta, con una query in più.

5. **Il controllo del minimo è legato alle visite.** Se nessuno apre il sito, l'annullamento parte in ritardo. Due richieste nello stesso istante potrebbero creare notifiche doppie. Rimedio: un cron.

6. **Il codice 3819 non serve con MariaDB.** In `api/index.php:173` è il codice di un CHECK violato in MySQL. MariaDB, usato da XAMPP, usa 4025: quindi un CHECK violato dà 500 invece di 400. Non si nota, perché PHP controlla gli stessi limiti prima.

7. **`strlen` conta i byte, non i caratteri.** "Città" sono 5 lettere ma 6 byte. Un testo con molti accenti vicino al limite può essere rifiutato. Rimedio: `mb_strlen`.

8. **Serve internet.** Vue, Vue Router e i font arrivano da CDN. Senza rete la pagina resta bianca. Inoltre `vue@3` non indica una versione precisa. Rimedio: scaricare i file nel progetto.

9. **Parti dello schema non usate:** `utente.foto`, `iscrizione.messaggio` e sei degli otto tipi di notifica. Sono previste per il futuro.

10. **Chi viene accettato, rifiutato o rimosso non riceve una notifica.** Lo vede in "I miei viaggi". È l'esercizio 2 della sezione 14.

11. **Rimuovere un partecipante usa ancora `confirm()`** (`js/admin/Viaggi.js:179`), mentre altrove c'è un pop-up. È accessibile, ma non uniforme.

12. **Stili ripetuti nell'HTML del login** (`style="..."` in `js/views/Login.js`). Andrebbero spostati in `css/Login.css`.

13. **La tabella dei viaggi admin scorre in orizzontale** anche a 1280px. Scorre solo la tabella, non la pagina.

14. **Il video ha un percorso fisso** (`/ProgettoWeb/videos/...`): se la cartella cambia nome non si vede più.

15. **Il cookie non è `secure`**, perché su `localhost` usiamo HTTP. In produzione servono HTTPS e `secure`.

16. **La connessione usa `root` senza password**, impostazione standard di XAMPP. In produzione servirebbe un utente con i soli permessi necessari.

17. **Consegna da completare:** `docs/relazione-design.md` e `docs/uso-genai.md` sono modelli ancora da compilare e in `docs/mockup` mancano le immagini. La pagina sull'uso della GenAI va scritta con quello che il gruppo ha usato davvero: è la prima cosa su cui possono fare domande.

---

## 13. Domande probabili

### Architettura

**Che cos'è un'API REST?** Un insieme di indirizzi che rappresentano risorse (`/viaggi/3`), su cui si agisce con i metodi HTTP. Ogni richiesta porta con sé quello che serve e la risposta qui è in JSON.

**La vostra è davvero REST?** Quasi. La sessione mantiene uno stato sul server, mentre REST puro sarebbe senza stato. E `/viaggi/3/annulla` è un'azione, non una risorsa.

**È MVC?** Ci somiglia. I repository sono il modello, i controller i controller, e la vista sta nel browser con Vue.

**Perché un router scritto a mano e non un framework?** Per capire come funziona. Con una ventina di indirizzi una catena di `if` resta leggibile.

**Cosa succede se MySQL è spento?** `config/database.php` intercetta l'errore e risponde 500 con "Database non raggiungibile" in JSON. La pagina mostra il messaggio.

**Differenza tra autenticazione e autorizzazione?** Autenticazione: chi sei (401). Autorizzazione: cosa puoi fare (403).

**Perché `require_once`?** Include il file una sola volta. Una classe definita due volte darebbe errore.

**Dove aggiungereste i log?** Nel `catch` finale di `api/index.php`, con `error_log()`: è il punto in cui passano tutti gli errori.

### PHP

**Perché `===` e non `==`?** Confronta anche il tipo. Con `==`, `0 == false` è vero.

**Perché `(int)` in `(int) $viaggio['id_organizzatore'] === $idUtente`?** Il valore può arrivare come testo. Con `===` un testo e un numero sono sempre diversi.

**Cosa fa `??`?** Usa il valore a destra se quello a sinistra non esiste o è `null`. Evita l'avviso "chiave non definita".

**Perché le proprietà sono `private`?** Solo la classe può usarle. Nessun altro file può toccare la connessione passando da un repository.

**Metodo statico o normale?** Quello statico non usa dati dell'oggetto e si chiama con `::`. Quello normale usa `$this`.

**Le date si confrontano come testo?** Sì, nel formato AAAA-MM-GG l'ordine alfabetico coincide con quello cronologico.

**Cosa sono `JSON_UNESCAPED_UNICODE` e `JSON_INVALID_UTF8_SUBSTITUTE`?** Il primo lascia gli accenti leggibili. Il secondo sostituisce i caratteri non validi invece di far fallire tutta la risposta.

### Database

**Che cos'è la SQL injection? Fate un esempio.** Inserire SQL dentro un campo. Con la query costruita unendo stringhe, l'email `' OR '1'='1` restituirebbe tutti gli utenti. Con i `?` è solo un'email che non esiste.

**Perché i trigger, se i controlli sono già in PHP?** Per i posti disponibili PHP non può essere sicuro: due richieste possono arrivare insieme (sezione 5.3).

**Il database è normalizzato?** Sì. Le relazioni molti a molti hanno la loro tabella e i dati non si ripetono. Il numero di partecipanti si calcola con `COUNT`, non è salvato.

**Perché non salvare il numero di partecipanti in una colonna?** Andrebbe aggiornato a ogni iscrizione e uscita. Se una volta non succede, il dato è sbagliato.

**A cosa serve `GROUP BY` in `selectSql()`?** Il join produce una riga per ogni partecipante. `GROUP BY v.id` le riunisce in una per viaggio e `COUNT` le conta.

**Cosa fa `GROUP_CONCAT`?** Unisce più righe in un testo: "Cultura, Mare". JavaScript lo divide di nuovo con `split`.

**Perché InnoDB?** Supporta transazioni e chiavi esterne.

**Cosa succede se cancello un utente?** Se ha organizzato viaggi il database lo impedisce (`RESTRICT`). Altrimenti spariscono anche iscrizioni, interessi e notifiche. Dal sito comunque si blocca, non si cancella.

**Perché `utf8mb4`?** È l'UTF-8 completo. Il vecchio `utf8` di MySQL non contiene, per esempio, le emoji.

### Sicurezza

**Cosa succede se modifico il JavaScript e vado su `/admin`?** Si vede la pagina vuota. I dati arrivano dall'API, che risponde 403.

**Che cos'è l'XSS e come vi proteggete?** Inserire uno script in un testo che altri leggeranno. Vue con `{{ }}` lo mostra come testo. Non usiamo `v-html`.

**Che cos'è il CSRF?** Un altro sito che fa partire una richiesta con il tuo cookie. `SameSite=Lax` impedisce l'invio del cookie nelle richieste di quel tipo.

**Cosa c'è nel cookie?** Solo un identificativo casuale. Nome, ruolo e id restano sul server.

**La password viaggia in chiaro?** Su `localhost` sì, perché è HTTP. In produzione HTTPS cifra tutta la comunicazione.

**Un utente può vedere le richieste di un viaggio non suo?** No. Il server le include solo per l'organizzatore.

**Il link della foto è pericoloso?** Accettiamo solo `http` e `https`, e dentro `<img>` il browser non esegue script. Resta il fatto che il sito esterno vede l'IP di chi apre la pagina.

### Vue e JavaScript

**Che cos'è la reattività?** Vue osserva i dati. Quando cambiano, aggiorna solo le parti di pagina che li usano.

**Differenza tra `v-if` e `v-show`?** `v-if` crea ed elimina l'elemento, `v-show` lo nasconde. Per il menu notifiche usiamo `v-show` perché `aria-controls` deve indicare un elemento che esiste.

**A cosa serve `:key` in un `v-for`?** Dà un'identità a ogni riga. Senza, Vue potrebbe riusare quella sbagliata dopo un cambio di ordine.

**Cosa fa `async/await`?** Aspetta il risultato di un'operazione lenta senza bloccare la pagina. `await` funziona solo con le Promise.

**Perché Options API e non Composition API?** È quella dei laboratori e divide il codice in sezioni chiare.

**Come evitate il doppio clic?** `occupato = true` disabilita i pulsanti durante la richiesta. Se ne arrivasse comunque una seconda, il server risponderebbe 409.

**Perché `viaggioVuoto()` è una funzione?** Restituisce ogni volta un oggetto nuovo. Con un oggetto unico, "Crea un altro viaggio" ritroverebbe i dati vecchi.

**Perché `JSON.parse(JSON.stringify(...))` nel profilo?** Crea una copia completa, compresa la lista degli interessi. Con `=` avremmo due nomi per lo stesso oggetto e "Annulla" non ripristinerebbe niente.

**Cosa succede se il link della foto è rotto?** `@error` svuota l'indirizzo. In Esplora torna l'illustrazione, nel dettaglio resta la fascia colorata.

### CSS e accessibilità

**Cosa vuol dire mobile first?** Si parte dal telefono e si aggiungono regole per gli schermi grandi. Il telefono, più lento, non deve annullare regole pensate per altri.

**Come avete scelto i breakpoint?** Dove il contenuto iniziava a stare stretto: 600, 768 e 900px sono i principali.

**Come avete verificato l'accessibilità?** Con MAUVE++ e axe, poi a mano: tastiera, contrasto, larghezza di 320px (sezione 10).

**Perché avete ancora degli avvisi in MAUVE++?** Sono punti da controllare a mano. Li abbiamo guardati e sappiamo dire perché restano (sezione 10.3).

**Che cosa sono A, AA e AAA?** I tre livelli delle WCAG. AA è quello richiesto di solito, anche dalle norme per i siti pubblici.

**Perché non basta il colore per indicare uno stato?** Chi non distingue i colori non lo vede. Per questo ogni stato ha anche un testo: "Confermato", "In attesa".

**Che differenza c'è tra `role="alert"` e `role="status"`?** `alert` interrompe la lettura, `status` aspetta una pausa.

### Metodo e lavoro di gruppo

**Come vi siete divisi il lavoro?** Rispondere con la divisione reale. Ognuno deve comunque saper spiegare anche le parti degli altri, almeno a grandi linee.

**Come avete lavorato insieme?** Con Git e GitHub, su un solo ramo. Il limite: due persone sullo stesso file creano conflitti. Con un ramo per ogni funzionalità sarebbe più ordinato.

**Cosa migliorereste?** Verifica dell'email, notifiche per accettati e rifiutati, limite ai tentativi di login, cron per il minimo (sezione 12).

**Avete usato strumenti di GenAI?** Rispondere con sincerità e in modo coerente con `docs/uso-genai.md`: per cosa, come è stato controllato il risultato, cosa è stato cambiato. Conta saper spiegare ogni riga.

---

## 14. Modifiche dal vivo

Esercizi del tipo che può chiedere il professore. Il codice degli esercizi 1–5 è stato provato su una copia del progetto e **non** è presente nel sito.

**Metodo generale per una nuova funzione:** database → repository → controller → ramo in `api/index.php` → funzione in `js/data.js` → vista.

### Esercizio 1 — Impedire di accettare richieste su un viaggio annullato

In `controllers/IscrizioneController.php`, dopo la riga 123:

```php
if ($viaggio['stato'] !== 'attivo') {
    ResponseHelper::error('Il viaggio è annullato', 409);
    return;
}
```

### Esercizio 2 — Avvisare chi viene accettato o rifiutato

I due tipi esistono già nell'ENUM di `notifica`. In `controllers/IscrizioneController.php`, dopo la riga 145:

```php
$tipo = 'richiesta_rifiutata';
$testo = 'Richiesta non accolta per il viaggio "' . $viaggio['titolo'] . '"';
if ($nuovoStato === 'confermata') {
    $tipo = 'richiesta_accettata';
    $testo = 'Richiesta accettata per il viaggio "' . $viaggio['titolo'] . '"';
}
$this->notifiche->crea($idPartecipante, $idViaggio, $tipo, $testo);
```

La campanella la mostra senza altre modifiche.

### Esercizio 3 — Filtro per budget massimo in Esplora

In `js/views/Esplora.js`:

1. In `data()`: `prezzoMassimo: '',`
2. In `viaggiFiltrati`, prima del `return`, e poi aggiungere `&& corrispondePrezzo`:

```js
const corrispondePrezzo =
    this.prezzoMassimo === '' || viaggio.prezzo <= this.prezzoMassimo;
```

3. In `resetFiltri()`: `this.prezzoMassimo = '';`
4. Nel pannello dei filtri, prima di `<div class="filter-options">` (riga 211):

```html
<label for="prezzo-massimo">Budget massimo (€)</label>
<input id="prezzo-massimo" type="number" min="0" v-model.number="prezzoMassimo">
```

### Esercizio 4 — Nuovo endpoint `GET /viaggi/{id}/partecipanti`

In `controllers/ViaggioController.php`:

```php
public function partecipanti($id)
{
    if ($this->repository->getById($id) === null) {
        ResponseHelper::error('Viaggio non trovato', 404);
        return;
    }
    ResponseHelper::json($this->iscrizioni->getPartecipanti($id));
}
```

In `api/index.php`, prima del ramo di `annulla` (riga 111):

```php
} elseif (preg_match('#^viaggi/(\d+)/partecipanti$#', $resource, $matches)) {
    $id = (int) $matches[1];
    if ($method === 'GET') $viaggioController->partecipanti($id);
    else metodoNonConsentito('GET');
```

### Esercizio 5 — Aggiungere un campo "difficoltà" al viaggio

È il più lungo, perché attraversa tutti i livelli. La parte SQL, PHP e `data.js` è stata provata, il form no.

| Passo | File | Cosa |
|---|---|---|
| 1 | `database/creazione_db.sql` | `difficolta ENUM('facile','media','impegnativa') NOT NULL DEFAULT 'media'` |
| 2 | `repositories/ViaggioRepository.php:74-88` | Colonna e `?` in più, una `s` in più nei tipi, `$data['difficolta']` in fondo |
| 3 | `repositories/ViaggioRepository.php:29` | `v.difficolta` nella SELECT |
| 4 | `controllers/ViaggioController.php:161` | `$difficolta = RequestHelper::testo($body, 'difficolta');` |
| 5 | `controllers/ViaggioController.php:209` | Controllo con `in_array`, come per `$tipo` |
| 6 | `controllers/ViaggioController.php:238-256` | `'difficolta' => $difficolta` nell'array |
| 7 | `js/data.js:143` | `difficolta: v.difficolta,` |
| 8 | `js/views/CreaViaggio.js` | Campo in `viaggioVuoto()`, in `dati`, e un `<select>` copiato da quello di riga 379 |
| 9 | `js/views/DettaglioViaggio.js:266-292` | Un `<li>` in più |

**Errore tipico:** dimenticare la lettera in `bind_param`. Il numero di lettere, di `?` e di variabili deve essere uguale.

### Modifiche rapide

| Richiesta | Dove |
|---|---|
| Iscrizioni chiuse 10 giorni prima invece di 7 | `controllers/ViaggioController.php:172` e messaggio alla 189, `js/views/CreaViaggio.js:116-117`, testo alla 536 |
| Password di almeno 10 caratteri | `controllers/AuthController.php:41-42`, `js/views/Login.js:58-59`, testo alla 225 |
| Massimo 30 partecipanti | `controllers/ViaggioController.php:197-198`, `js/views/CreaViaggio.js:128-129`, attributo `max` del campo |
| Nuova categoria | Una riga in `categoria`. Compare da sola nei filtri e nel form. Per l'illustrazione: `js/data.js:40-49` |
| Esplora ordinata per prezzo | `repositories/ViaggioRepository.php:52`: `ORDER BY v.budget_indicativo` |
| Mostrare anche i viaggi pieni | Togliere `haPostiDisponibili` in `js/views/Esplora.js:47-49` |
| Cambiare il verde del sito | `css/style.css:19` (ricontrollare il contrasto) |
| 50 notifiche invece di 20 | `repositories/NotificaRepository.php:19` |

---

## 15. Commenti da aggiungere al codice

Proposta: **niente di tutto questo è ancora nel codice.** Il codice è già commentato, quindi l'elenco copre solo i punti in cui manca il *perché*. Un commento che ripete il codice (`// incremento i`) non serve.

"Sopra la riga" indica la riga attuale. Inserendoli, conviene partire dal fondo di ogni file: così i numeri delle righe precedenti restano validi. Dopo l'inserimento i riferimenti di questa guida vanno aggiornati.

La stella ★ segna i più utili all'orale.

### Backend

| # | File e riga | Commento |
|---|---|---|
| 1 ★ | `config/database.php:4` | `// Gli errori di MySQLi diventano eccezioni: le gestisce il catch di api/index.php.` |
| 2 | `api/.htaccess:3` | `# Tutte le richieste ad /api/... arrivano a index.php. QSA conserva la query string (?ricerca=...).` |
| 3 ★ | `api/index.php:35` | `// Tolgo la cartella del progetto dal percorso: resta solo la risorsa, es. "viaggi/3".` |
| 4 ★ | `api/index.php:52` | `// Ogni controller riceve i repository che gli servono: la connessione e' una sola.` |
| 5 | `api/index.php:180` | `// Risposta generica: i dettagli dell'errore non vanno mostrati all'utente.` |
| 6 | `helpers/RequestHelper.php:30` | `// La regex controlla solo la forma: checkdate scarta le date inesistenti, es. 2027-02-30.` |
| 7 ★ | `controllers/AuthController.php:41` | `// Massimo 72: bcrypt ignora quello che viene dopo.` |
| 8 | `controllers/AuthController.php:53` | `// Se due registrazioni arrivano insieme, la seconda viene fermata dal vincolo UNIQUE (errore 1062).` |
| 9 | `controllers/ViaggioController.php:29` | `// (int) perche' l'id puo' arrivare come testo e === confronta anche il tipo.` |
| 10 | `controllers/ViaggioController.php:191` | `// Le date AAAA-MM-GG si possono confrontare come testo.` |
| 11 | `controllers/ViaggioController.php:200` | `// Confronto minimo e massimo solo se anche il massimo e' un numero.` |
| 12 ★ | `controllers/IscrizioneController.php:95` | `// Chi e' solo in attesa puo' ritirare la richiesta anche dopo il limite: non occupa un posto.` |
| 13 ★ | `repositories/ViaggioRepository.php:22` | `// COUNT conta solo le iscrizioni confermate: sono i posti occupati.` |
| 14 ★ | `repositories/ViaggioRepository.php:81` | `// Tipi dei parametri nello stesso ordine dei ?: i = intero, s = testo, d = decimale.` |
| 15 ★ | `repositories/UtenteRepository.php:108` | `// Se un filtro e' vuoto la condizione ? = '' e' vera e non esclude nessuno.` |
| 16 | `repositories/AdminRepository.php:131` | `// Un valore per ogni ?: quelli usati piu' volte vanno ripetuti.` |
| 17 | `repositories/AdminRepository.php:157` | `// SUM(condizione) conta le righe in cui la condizione e' vera (vero vale 1).` |

### Database

| # | File e riga | Commento |
|---|---|---|
| 18 ★ | `database/creazione_db.sql:65` | `-- Una riga per ogni coppia utente-viaggio: chi esce cambia stato, la riga non si cancella.` |
| 19 ★ | `database/creazione_db.sql:138` | `-- Blocca una nuova iscrizione se i posti sono finiti.` |
| 20 | `database/creazione_db.sql:155` | `-- Stesso controllo per chi viene accettato o rientra. L'organizzatore non puo' uscire.` |

### Frontend

| # | File e riga | Commento |
|---|---|---|
| 21 ★ | `js/data.js:106` | `// Unico punto in cui le colonne del database diventano i nomi usati nelle viste.` |
| 22 | `js/data.js:114` | `// Number(): alcune query restituiscono i numeri come testo.` |
| 23 ★ | `js/router.js:131` | `// Serve solo a guidare l'utente: i permessi veri li controlla PHP (401 e 403).` |
| 24 | `js/router.js:147` | `// Ricordiamo la pagina richiesta: dopo il login si torna li'.` |
| 25 ★ | `js/views/DettaglioViaggio.js:28` | `// Apre e chiude il pop-up. $nextTick aspetta che Vue abbia aggiornato la pagina,` / `// ?. evita un errore se l'elemento non c'e' piu'.` |
| 26 | `js/views/DettaglioViaggio.js:88` | `// Uscendo dalla pagina l'id sparisce: non c'e' niente da caricare.` |
| 27 ★ | `js/views/DettaglioViaggio.js:127` | `// Ricarico dal server: posti e stato devono essere quelli veri.` |
| 28 | `js/views/DettaglioViaggio.js:570` | `<!-- cancel e' il tasto Esc: chiudiamo cambiando la variabile, come con il pulsante -->` |
| 29 | `js/views/CreaViaggio.js:3` | `// E' una funzione, cosi' ogni volta si ottiene un modulo nuovo e vuoto.` |
| 30 | `js/views/CreaViaggio.js:211` | `// e.campi contiene gli errori dei singoli campi trovati da PHP.` |
| 31 | `js/views/Esplora.js:47` | `// I viaggi pieni arrivano dal server ma qui non si mostrano.` |
| 32 | `js/views/ImieiViaggi.js:146` | `// Due funzioni di appoggio: la prima divide i viaggi, la seconda li ordina per data.` |
| 33 ★ | `js/views/Profilo.js:82` | `// Copia completa del profilo: se l'utente annulla, si torna a questa.` |
| 34 | `js/components/Navbar.js:55` | `// letta vale 0 o 1.` |
| 35 | `js/admin/Utenti.js:87` | `// Aggiorno solo questa riga, senza ricaricare tutto l'elenco.` |

### CSS

| # | File e riga | Commento |
|---|---|---|
| 36 | `css/DettaglioViaggio.css:205` | `/* Telefono: riepilogo fisso sopra la barra in basso (68px). Da 900px e' una colonna laterale. */` |
| 37 ★ | `css/DettaglioViaggio.css:651` | `/* Velo scuro: il testo bianco si legge anche su una foto chiara. */` |

**Se vuoi il minimo indispensabile:** solo quelli con la stella (16 commenti).
