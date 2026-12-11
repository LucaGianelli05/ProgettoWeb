SET NAMES utf8mb4;

DROP DATABASE IF EXISTS unitrip;
CREATE DATABASE unitrip CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE unitrip;

CREATE TABLE utente (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(60) NOT NULL,
  cognome VARCHAR(60) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  corso VARCHAR(120) NOT NULL,
  anno TINYINT UNSIGNED NULL,
  foto VARCHAR(255) NULL,
  bio VARCHAR(500) NULL,
  ruolo ENUM('studente','admin') NOT NULL DEFAULT 'studente',
  stato ENUM('attivo','bloccato') NOT NULL DEFAULT 'attivo',
  data_registrazione DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT ck_email CHECK (email LIKE '_%@studio.unibo.it'),
  CONSTRAINT ck_anno CHECK (anno BETWEEN 1 AND 6)
) ENGINE=InnoDB;

CREATE TABLE categoria (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(40) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE viaggio (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_organizzatore INT UNSIGNED NOT NULL,
  titolo VARCHAR(120) NOT NULL,
  destinazione VARCHAR(100) NOT NULL,
  paese VARCHAR(60) NOT NULL,
  data_inizio DATE NOT NULL,
  data_fine DATE NOT NULL,
  descrizione TEXT NOT NULL,
  programma TEXT NULL,               -- un'attivita' per riga (facoltativo)
  budget_indicativo DECIMAL(8,2) NOT NULL,
  mezzo_trasporto ENUM('treno','aereo','auto','pullman','altro') NOT NULL,
  alloggio VARCHAR(150) NOT NULL,
  min_partecipanti TINYINT UNSIGNED NOT NULL,
  max_partecipanti TINYINT UNSIGNED NOT NULL,
  scadenza_iscrizioni DATE NOT NULL,
  data_limite_uscita DATE NOT NULL,  -- [MOD] ultimo giorno utile per uscire
  tipo_iscrizione ENUM('libera','approvazione') NOT NULL DEFAULT 'libera',
  foto_copertina VARCHAR(255) NULL,
  stato ENUM('attivo','annullato','nascosto') NOT NULL DEFAULT 'attivo',
  motivo_annullamento VARCHAR(200) NULL,
  data_creazione DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_viaggio_org FOREIGN KEY (id_organizzatore)
    REFERENCES utente(id) ON DELETE RESTRICT,
  CONSTRAINT ck_date CHECK (data_fine >= data_inizio),
  CONSTRAINT ck_scadenza CHECK (scadenza_iscrizioni < data_inizio),
  CONSTRAINT ck_limite_uscita CHECK (data_limite_uscita < data_inizio),  
  CONSTRAINT ck_posti CHECK (min_partecipanti >= 1
                             AND min_partecipanti <= max_partecipanti),
  CONSTRAINT ck_budget CHECK (budget_indicativo >= 0),                   
  CONSTRAINT ck_motivo CHECK (stato <> 'annullato'
                              OR motivo_annullamento IS NOT NULL),       
  INDEX idx_viaggio_inizio (data_inizio),
  INDEX idx_viaggio_dest (destinazione)
) ENGINE=InnoDB;

CREATE TABLE iscrizione (
  id_utente INT UNSIGNED NOT NULL,
  id_viaggio INT UNSIGNED NOT NULL,
  stato ENUM('in_attesa','confermata','rifiutata','annullata','rimossa') NOT NULL,
  messaggio VARCHAR(300) NULL,
  data_richiesta DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  data_decisione DATETIME NULL,
  PRIMARY KEY (id_utente, id_viaggio),
  CONSTRAINT fk_isc_utente FOREIGN KEY (id_utente)
    REFERENCES utente(id) ON DELETE CASCADE,
  CONSTRAINT fk_isc_viaggio FOREIGN KEY (id_viaggio)
    REFERENCES viaggio(id) ON DELETE CASCADE,
  CONSTRAINT ck_decisione CHECK (stato <> 'in_attesa'
                                 OR data_decisione IS NULL),             
  INDEX idx_isc_viaggio_stato (id_viaggio, stato)
) ENGINE=InnoDB;

CREATE TABLE viaggio_categoria (
  id_viaggio INT UNSIGNED NOT NULL,
  id_categoria INT UNSIGNED NOT NULL,
  PRIMARY KEY (id_viaggio, id_categoria),
  FOREIGN KEY (id_viaggio) REFERENCES viaggio(id) ON DELETE CASCADE,
  FOREIGN KEY (id_categoria) REFERENCES categoria(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE utente_categoria (
  id_utente INT UNSIGNED NOT NULL,
  id_categoria INT UNSIGNED NOT NULL,
  PRIMARY KEY (id_utente, id_categoria),
  FOREIGN KEY (id_utente) REFERENCES utente(id) ON DELETE CASCADE,
  FOREIGN KEY (id_categoria) REFERENCES categoria(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE notifica (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_utente INT UNSIGNED NOT NULL,
  id_viaggio INT UNSIGNED NULL,
  tipo ENUM('nuova_iscrizione','richiesta_accettata','richiesta_rifiutata',
            'viaggio_annullato','modifica_date','posto_liberato',
            'partecipante_uscito','partecipante_rimosso') NOT NULL,
  testo VARCHAR(255) NOT NULL,
  letta BOOLEAN NOT NULL DEFAULT FALSE,
  data_creazione DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_utente) REFERENCES utente(id) ON DELETE CASCADE,
  FOREIGN KEY (id_viaggio) REFERENCES viaggio(id) ON DELETE SET NULL,
  INDEX idx_notifica_utente (id_utente, letta)
) ENGINE=InnoDB;

CREATE TABLE segnalazione (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    id_segnalante INT UNSIGNED NOT NULL,
    id_utente_segnalato INT UNSIGNED NULL,
    id_viaggio INT UNSIGNED NULL,

    motivo ENUM(
        'comportamento_inappropriato',
        'contenuto_inappropriato',
        'informazioni_false',
        'spam',
        'altro'
    ) NOT NULL,

    descrizione TEXT NOT NULL,

    stato ENUM(
        'aperta',
        'in_esame',
        'risolta',
        'archiviata'
    ) NOT NULL DEFAULT 'aperta',

    id_admin_gestore INT UNSIGNED NULL,
    nota_amministratore TEXT NULL,

    data_creazione DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_aggiornamento DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    data_chiusura DATETIME NULL,

    CONSTRAINT fk_seg_segnalante
        FOREIGN KEY (id_segnalante)
        REFERENCES utente(id) ON DELETE CASCADE,

    CONSTRAINT fk_seg_utente
        FOREIGN KEY (id_utente_segnalato)
        REFERENCES utente(id) ON DELETE CASCADE,

    CONSTRAINT fk_seg_viaggio
        FOREIGN KEY (id_viaggio)
        REFERENCES viaggio(id) ON DELETE CASCADE,

    CONSTRAINT fk_seg_admin
        FOREIGN KEY (id_admin_gestore)
        REFERENCES utente(id) ON DELETE SET NULL,

    CONSTRAINT ck_seg_destinatario CHECK (
        (id_utente_segnalato IS NOT NULL AND id_viaggio IS NULL)
        OR
        (id_utente_segnalato IS NULL AND id_viaggio IS NOT NULL)
    ),

    CONSTRAINT ck_seg_no_autosegnalazione CHECK (
        id_utente_segnalato IS NULL
        OR id_utente_segnalato <> id_segnalante
    ),

    INDEX idx_seg_stato (stato),
    INDEX idx_seg_data (data_creazione)
) ENGINE=InnoDB;


-- Trigger
DELIMITER $$

-- L'organizzatore e' il primo partecipante confermato.
-- Il PHP NON deve inserire questa iscrizione.
CREATE TRIGGER trg_viaggio_ai AFTER INSERT ON viaggio FOR EACH ROW
BEGIN
  INSERT INTO iscrizione (id_utente, id_viaggio, stato, data_richiesta, data_decisione)
  VALUES (NEW.id_organizzatore, NEW.id, 'confermata',
          NEW.data_creazione, NEW.data_creazione);
END$$

-- Massimo non inferiore ai confermati; organizzatore non modificabile.
CREATE TRIGGER trg_viaggio_bu BEFORE UPDATE ON viaggio FOR EACH ROW
BEGIN
  IF NEW.id_organizzatore <> OLD.id_organizzatore THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Organizzatore non modificabile';
  END IF;
  IF NEW.max_partecipanti < OLD.max_partecipanti
     AND NEW.max_partecipanti < (SELECT COUNT(*) FROM iscrizione
           WHERE id_viaggio = OLD.id AND stato = 'confermata' LOCK IN SHARE MODE) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Massimo inferiore agli iscritti confermati';
  END IF;
END$$

CREATE TRIGGER trg_iscrizione_bi BEFORE INSERT ON iscrizione FOR EACH ROW
BEGIN
  DECLARE v_max INT;
  DECLARE v_occupati INT;
  IF NEW.stato = 'confermata' THEN
    -- letture bloccanti: vedono anche le iscrizioni appena confermate da altri
    -- (FOR UPDATE su viaggio qui non e' ammesso: errore 1442)
    SELECT max_partecipanti INTO v_max FROM viaggio
      WHERE id = NEW.id_viaggio LOCK IN SHARE MODE;
    SELECT COUNT(*) INTO v_occupati FROM iscrizione
      WHERE id_viaggio = NEW.id_viaggio AND stato = 'confermata' LOCK IN SHARE MODE;
    IF v_occupati >= v_max THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Viaggio completo';
    END IF;
  END IF;
END$$

CREATE TRIGGER trg_iscrizione_bu BEFORE UPDATE ON iscrizione FOR EACH ROW
BEGIN
  DECLARE v_max INT;
  DECLARE v_occupati INT;
  IF NEW.id_utente <> OLD.id_utente OR NEW.id_viaggio <> OLD.id_viaggio THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Chiave iscrizione non modificabile';
  END IF;
  IF NEW.stato <> 'confermata' AND EXISTS (SELECT 1 FROM viaggio
       WHERE id = OLD.id_viaggio AND id_organizzatore = OLD.id_utente) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'L''organizzatore non puo'' uscire dal viaggio';
  END IF;
  IF NEW.stato = 'confermata' AND OLD.stato <> 'confermata' THEN
    SELECT max_partecipanti INTO v_max FROM viaggio
      WHERE id = NEW.id_viaggio LOCK IN SHARE MODE;
    SELECT COUNT(*) INTO v_occupati FROM iscrizione
      WHERE id_viaggio = NEW.id_viaggio AND stato = 'confermata' LOCK IN SHARE MODE;
    IF v_occupati >= v_max THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Viaggio completo';
    END IF;
  END IF;
END$$

-- Non scatta per le cancellazioni a cascata: eliminare un viaggio resta possibile.
CREATE TRIGGER trg_iscrizione_bd BEFORE DELETE ON iscrizione FOR EACH ROW
BEGIN
  IF EXISTS (SELECT 1 FROM viaggio
       WHERE id = OLD.id_viaggio AND id_organizzatore = OLD.id_utente) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'L''iscrizione dell''organizzatore non e'' eliminabile';
  END IF;
END$$

DELIMITER ;
