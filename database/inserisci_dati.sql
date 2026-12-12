-- Dati di prova. Importare DOPO creazione_db.sql.
-- Password di tutti gli utenti: Password1!  (salvata come hash con password_hash)
SET NAMES utf8mb4;
USE unitrip;

INSERT INTO categoria (id, nome) VALUES
  (1, 'Mare'), (2, 'Montagna'), (3, 'Città'), (4, 'Natura'), (5, 'Avventura'),
  (6, 'Relax'), (7, 'Cultura'), (8, 'Fotografia'), (9, 'Sport'), (10, 'Cibo');

INSERT INTO utente (id, nome, cognome, email, password_hash, corso, anno, bio, ruolo) VALUES
  (1, 'Luca', 'Ferri', 'luca.ferri@studio.unibo.it',
   '$2y$10$rptt/5E6oGUoF.WmLiHcvueCsxvbinQJHMpkhJ9i8vwocZ7ofdiz6',
   'Ingegneria e Scienze Informatiche', 3, NULL, 'admin'),
  (2, 'Marco', 'Rossi', 'marco.rossi@studio.unibo.it',
   '$2y$10$rptt/5E6oGUoF.WmLiHcvueCsxvbinQJHMpkhJ9i8vwocZ7ofdiz6',
   'Ingegneria e Scienze Informatiche', 2, 'Amo il treno e i borghi sul mare.', 'studente'),
  (3, 'Giulia', 'Bianchi', 'giulia.bianchi@studio.unibo.it',
   '$2y$10$rptt/5E6oGUoF.WmLiHcvueCsxvbinQJHMpkhJ9i8vwocZ7ofdiz6',
   'Architettura', 1, 'Città d''arte, musei e buon cibo.', 'studente'),
  (4, 'Sara', 'Conti', 'sara.conti@studio.unibo.it',
   '$2y$10$rptt/5E6oGUoF.WmLiHcvueCsxvbinQJHMpkhJ9i8vwocZ7ofdiz6',
   'Psicologia', 3, NULL, 'studente'),
  (5, 'Davide', 'Neri', 'davide.neri@studio.unibo.it',
   '$2y$10$rptt/5E6oGUoF.WmLiHcvueCsxvbinQJHMpkhJ9i8vwocZ7ofdiz6',
   'Economia', 2, NULL, 'studente');

INSERT INTO utente_categoria (id_utente, id_categoria) VALUES
  (2, 1), (2, 4), (3, 3), (3, 7), (3, 10);

-- Iscrizioni e uscite chiudono una settimana prima della partenza (come nel form).
-- Il trigger trg_viaggio_ai iscrive in automatico l'organizzatore come 'confermata'.
INSERT INTO viaggio (id, id_organizzatore, titolo, destinazione, paese, data_inizio, data_fine,
                     descrizione, programma, budget_indicativo, mezzo_trasporto, alloggio,
                     min_partecipanti, max_partecipanti, scadenza_iscrizioni, data_limite_uscita,
                     tipo_iscrizione, foto_copertina) VALUES
  (1, 2, 'Un weekend tra i borghi', 'Cinque Terre', 'Italia', '2027-07-17', '2027-07-19',
   'Un weekend alla scoperta dei borghi delle Cinque Terre, tra panorami sul mare, passeggiate e buon cibo.',
   'Sentiero Azzurro da Monterosso a Vernazza\nBagno a Riomaggiore\nCena a Manarola',
   150.00, 'treno', 'Ostello a Riomaggiore', 2, 6, '2027-07-10', '2027-07-10', 'approvazione', 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=1200'),
  (2, 3, 'Alla scoperta di Barcellona', 'Barcellona', 'Spagna', '2027-06-15', '2027-06-20',
   'Alla scoperta di Barcellona tra spiagge, cultura, architettura e divertimento.',
   'Visita della Sagrada Família\nLa Rambla e mercato della Boqueria\nGiornata al mare',
   350.00, 'aereo', 'Appartamento in centro', 2, 6, '2027-06-08', '2027-06-08', 'libera', 'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=1200'),
  (3, 4, 'Avventura tra le montagne', 'Dolomiti', 'Italia', '2027-07-20', '2027-07-25',
   'Un viaggio immersi nella natura, tra trekking, escursioni e paesaggi di montagna.',
   'Trekking alle Tre Cime\nLago di Braies\nGiornata libera',
   280.00, 'auto', 'Rifugio', 2, 3, '2027-07-13', '2027-07-13', 'libera', 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200'),
  (4, 5, 'Una settimana a Lisbona', 'Lisbona', 'Portogallo', '2027-07-10', '2027-07-16',
   'Una settimana tra i quartieri caratteristici, i tram e i panorami di Lisbona.',
   NULL, 420.00, 'aereo', 'Ostello in Alfama', 2, 5, '2027-07-03', '2027-07-03', 'libera', 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=1200'),
  -- viaggio gia' concluso: compare tra i "Viaggi fatti" del profilo
  (5, 2, 'Una giornata fuori dai libri', 'Firenze', 'Italia', '2026-10-10', '2026-10-11',
   'Uffizi, Ponte Vecchio e una bistecca come si deve.', NULL,
   90.00, 'treno', 'B&B vicino alla stazione', 2, 4, '2026-10-03', '2026-10-03', 'libera', NULL);

INSERT INTO viaggio_categoria (id_viaggio, id_categoria) VALUES
  (1, 1), (2, 3), (2, 7), (3, 2), (3, 4), (4, 3), (5, 7);

-- Viaggio 1: due richieste in attesa. Viaggio 3: al completo (3 su 3).
INSERT INTO iscrizione (id_utente, id_viaggio, stato, data_decisione) VALUES
  (3, 1, 'confermata', NOW()),
  (4, 1, 'in_attesa', NULL),
  (5, 1, 'in_attesa', NULL),
  (2, 2, 'confermata', NOW()),
  (5, 2, 'confermata', NOW()),
  (2, 3, 'confermata', NOW()),
  (5, 3, 'confermata', NOW()),
  (3, 5, 'confermata', NOW());
