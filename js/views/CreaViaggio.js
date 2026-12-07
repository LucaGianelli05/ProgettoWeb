import { salvaViaggio } from './Viaggi.js';

export default {
    data() {
        return {
            viaggio: {
                destinazione: '',
                paese: '',
                categoria: '',
                dataPartenza: '',
                dataRitorno: '',
                prezzo: '',
                postiMassimi: 4,
                immagine: '',
                descrizione: '',
                programma: ''
            },

            categorie: [
                'Mare',
                'Città',
                'Natura',
                'Avventura',
                'Cultura',
                'Altro'
            ],

            viaggioCreato: false,
            errore: '',
            nuovoViaggio: null
        };
    },

    computed: {
        dateValide() {
            const partenza = this.convertiData(this.viaggio.dataPartenza);
            const ritorno = this.convertiData(this.viaggio.dataRitorno);

            if (!partenza || !ritorno) {
                return false;
            }

            return ritorno > partenza;
        }
    },

    methods: {
        // Converte GG/MM/AAAA in AAAA-MM-GG
        // e controlla che la data esista davvero
        convertiData(data) {
            if (!data) return null;

            const parti = data.split('/');

            if (parti.length !== 3) return null;

            const [giorno, mese, anno] = parti;

            if (
                !/^\d{2}$/.test(giorno) ||
                !/^\d{2}$/.test(mese) ||
                !/^\d{4}$/.test(anno)
            ) {
                return null;
            }

            const giornoNumero = Number(giorno);
            const meseNumero = Number(mese);
            const annoNumero = Number(anno);

            const dataVerificata = new Date(
                annoNumero,
                meseNumero - 1,
                giornoNumero
            );

            if (
                dataVerificata.getFullYear() !== annoNumero ||
                dataVerificata.getMonth() !== meseNumero - 1 ||
                dataVerificata.getDate() !== giornoNumero
            ) {
                return null;
            }

            return `${anno}-${mese}-${giorno}`;
        },

        // Restituisce la data di oggi nel formato AAAA-MM-GG
        dataDiOggi() {
            const oggi = new Date();

            const anno = oggi.getFullYear();
            const mese = String(oggi.getMonth() + 1).padStart(2, '0');
            const giorno = String(oggi.getDate()).padStart(2, '0');

            return `${anno}-${mese}-${giorno}`;
        },

        // Crea l'etichetta leggibile delle date
        formattaIntervalloDate(dataPartenza, dataRitorno) {
            const partenza = new Date(dataPartenza + 'T00:00:00');
            const ritorno = new Date(dataRitorno + 'T00:00:00');

            const mesi = [
                'gen', 'feb', 'mar', 'apr', 'mag', 'giu',
                'lug', 'ago', 'set', 'ott', 'nov', 'dic'
            ];

            const giornoPartenza = partenza.getDate();
            const giornoRitorno = ritorno.getDate();

            const mesePartenza = mesi[partenza.getMonth()];
            const meseRitorno = mesi[ritorno.getMonth()];

            const annoPartenza = partenza.getFullYear();
            const annoRitorno = ritorno.getFullYear();

            if (annoPartenza !== annoRitorno) {
                return `${giornoPartenza} ${mesePartenza} ${annoPartenza} – ${giornoRitorno} ${meseRitorno} ${annoRitorno}`;
            }

            if (partenza.getMonth() === ritorno.getMonth()) {
                return `${giornoPartenza}–${giornoRitorno} ${mesePartenza} ${annoPartenza}`;
            }

            return `${giornoPartenza} ${mesePartenza} – ${giornoRitorno} ${meseRitorno} ${annoPartenza}`;
        },

        // Calcola la durata del viaggio
        calcolaDurata(dataPartenza, dataRitorno) {
            const partenza = new Date(dataPartenza + 'T00:00:00');
            const ritorno = new Date(dataRitorno + 'T00:00:00');

            const differenza = Math.round(
                (ritorno - partenza) / (1000 * 60 * 60 * 24)
            );

            return differenza + 1;
        },

        // Pubblica e salva il viaggio
        pubblicaViaggio() {
            this.errore = '';

            const prezzo = Number(this.viaggio.prezzo);
            const posti = Number(this.viaggio.postiMassimi);

            // Controllo delle date
            const dataPartenza = this.convertiData(
                this.viaggio.dataPartenza
            );

            const dataRitorno = this.convertiData(
                this.viaggio.dataRitorno
            );

            if (!dataPartenza || !dataRitorno) {
                this.errore =
                    'Inserisci date valide nel formato GG/MM/AAAA.';
                return;
            }

            if (dataPartenza < this.dataDiOggi()) {
                this.errore =
                    'La data di partenza non può essere nel passato.';
                return;
            }

            if (dataRitorno <= dataPartenza) {
                this.errore =
                    'La data di ritorno deve essere successiva alla partenza.';
                return;
            }

            // Controllo del prezzo
            if (!Number.isFinite(prezzo) || prezzo <= 0) {
                this.errore =
                    'Inserisci un budget maggiore di zero.';
                return;
            }

            // Controllo dei partecipanti
            if (!Number.isInteger(posti) || posti < 2 || posti > 20) {
                this.errore =
                    'Il numero di partecipanti deve essere compreso tra 2 e 20.';
                return;
            }

            // Controllo dei campi obbligatori
            if (
                !this.viaggio.destinazione.trim() ||
                !this.viaggio.paese.trim() ||
                !this.viaggio.categoria ||
                !this.viaggio.descrizione.trim()
            ) {
                this.errore =
                    'Completa tutti i campi obbligatori.';
                return;
            }

            // Preparazione del programma
            const programma = this.viaggio.programma
                .split('\n')
                .map(attivita => attivita.trim())
                .filter(attivita => attivita !== '');

            // Durata del viaggio
            const durata = this.calcolaDurata(
                dataPartenza,
                dataRitorno
            );

            // Categoria e illustrazione
            const illustrazioni = {
                'Mare': 'borghi',
                'Città': 'citta',
                'Natura': 'natura',
                'Avventura': 'natura',
                'Cultura': 'citta',
                'Altro': 'borghi'
            };

            // Creazione dell'oggetto viaggio
            this.nuovoViaggio = {
                id: Date.now(),

                destinazione: this.viaggio.destinazione.trim(),
                paese: this.viaggio.paese.trim(),
                localita: this.viaggio.destinazione.trim(),

                titolo: `Un viaggio a ${this.viaggio.destinazione.trim()}`,

                categoria: this.viaggio.categoria,

                dataPartenza: dataPartenza,
                dataRitorno: dataRitorno,
                dataLabel: this.formattaIntervalloDate(
                    dataPartenza,
                    dataRitorno
                ),
                durata: `${durata} ${durata === 1 ? 'giorno' : 'giorni'}`,

                prezzo: prezzo,
                tipoPrezzo: 'stimato',

                postiMassimi: posti,
                partecipanti: 1,
                postiLiberi: posti - 1,

                mezzo: 'Da definire',

                immagine: this.viaggio.immagine.trim(),
                illustrazione: illustrazioni[this.viaggio.categoria],

                descrizione: this.viaggio.descrizione.trim(),
                programma: programma,

                organizzatore: 'Utente attuale',
                stato: 'Iscrizione libera',
                statoClasse: 'confirmed'
            };

            // Salvataggio nel localStorage
            try {
                salvaViaggio(this.nuovoViaggio);

                console.log(
                    'Viaggio salvato:',
                    this.nuovoViaggio
                );

                this.viaggioCreato = true;

            } catch (errore) {
                console.error('Errore nel salvataggio:', errore);
                this.errore =
                    'Non è stato possibile salvare il viaggio. Riprova.';
            }
        },

        // Torna alla pagina Esplora
        annullaCreazione() {
            this.$router.push('/esplora');
        },

        // Prepara il modulo per creare un altro viaggio
        creaAltroViaggio() {
            this.viaggio = {
                destinazione: '',
                paese: '',
                categoria: '',
                dataPartenza: '',
                dataRitorno: '',
                prezzo: '',
                postiMassimi: 4,
                immagine: '',
                descrizione: '',
                programma: ''
            };

            this.nuovoViaggio = null;
            this.viaggioCreato = false;
            this.errore = '';
        }
    },

    template: `
        <section class="create-trip-page">

            <!-- INTRODUZIONE -->

            <div class="create-trip-heading">

                <span class="eyebrow">
                    LA TUA PROSSIMA AVVENTURA
                </span>

                <h1>
                    Crea un viaggio.
                </h1>

                <p>
                    Hai già una meta in mente?
                    Condividila con altri studenti e trova
                    persone con cui partire.
                </p>

            </div>

            <!-- FORM DI CREAZIONE -->

            <form
                v-if="!viaggioCreato"
                class="create-trip-form"
                @submit.prevent="pubblicaViaggio">

                <!-- COLONNA PRINCIPALE -->

                <div class="create-trip-main">

                    <!-- SEZIONE 1: DESTINAZIONE -->

                    <div class="create-form-section">

                        <div class="create-section-heading">
                            <span class="create-section-number">01</span>

                            <div>
                                <h2>Informazioni generali</h2>
                                <p>Raccontaci dove vorresti andare.</p>
                            </div>
                        </div>

                        <div class="create-form-grid">

                            <div class="form-group">
                                <label for="destinazione">
                                    Destinazione *
                                </label>

                                <input
                                    id="destinazione"
                                    type="text"
                                    v-model.trim="viaggio.destinazione"
                                    placeholder="Es. Barcellona"
                                    maxlength="80"
                                    required
                                >
                            </div>

                            <div class="form-group">
                                <label for="paese">
                                    Paese *
                                </label>

                                <input
                                    id="paese"
                                    type="text"
                                    v-model.trim="viaggio.paese"
                                    placeholder="Es. Spagna"
                                    maxlength="60"
                                    required
                                >
                            </div>

                            <div class="form-group form-group-full">
                                <label for="categoria">
                                    Tipologia di viaggio *
                                </label>

                                <select
                                    id="categoria"
                                    v-model="viaggio.categoria"
                                    required
                                >
                                    <option value="" disabled>
                                        Seleziona una categoria
                                    </option>

                                    <option
                                        v-for="categoria in categorie"
                                        :key="categoria"
                                        :value="categoria"
                                    >
                                        {{ categoria }}
                                    </option>
                                </select>
                            </div>

                        </div>

                    </div>

                    <!-- SEZIONE 2: DATE E BUDGET -->

                    <div class="create-form-section">

                        <div class="create-section-heading">
                            <span class="create-section-number">02</span>

                            <div>
                                <h2>Date e budget</h2>
                                <p>Definisci i dettagli organizzativi.</p>
                            </div>
                        </div>

                        <div class="create-form-grid">

                            <div class="form-group">
                                <label for="data-partenza">
                                    Data di partenza *
                                </label>

                                <input
                                    id="data-partenza"
                                    type="text"
                                    v-model.trim="viaggio.dataPartenza"
                                    placeholder="GG/MM/AAAA"
                                    inputmode="numeric"
                                    maxlength="10"
                                    required
                                >
                            </div>

                            <div class="form-group">
                                <label for="data-ritorno">
                                    Data di ritorno *
                                </label>

                                <input
                                    id="data-ritorno"
                                    type="text"
                                    v-model.trim="viaggio.dataRitorno"
                                    placeholder="GG/MM/AAAA"
                                    inputmode="numeric"
                                    maxlength="10"
                                    required
                                >
                            </div>

                            <div class="form-group">
                                <label for="prezzo">
                                    Budget per persona (€) *
                                </label>

                                <input
                                    id="prezzo"
                                    type="number"
                                    v-model="viaggio.prezzo"
                                    min="1"
                                    step="1"
                                    placeholder="Es. 350"
                                    required
                                >

                                <small>
                                    Inserisci una stima del costo complessivo.
                                </small>
                            </div>

                            <div class="form-group">
                                <label for="posti">
                                    Numero massimo partecipanti *
                                </label>

                                <input
                                    id="posti"
                                    type="number"
                                    v-model.number="viaggio.postiMassimi"
                                    min="2"
                                    max="20"
                                    step="1"
                                    required
                                >

                                <small>
                                    Il numero comprende anche te.
                                </small>
                            </div>

                        </div>

                    </div>

                    <!-- SEZIONE 3: DESCRIZIONE -->

                    <div class="create-form-section">

                        <div class="create-section-heading">
                            <span class="create-section-number">03</span>

                            <div>
                                <h2>Racconta il tuo viaggio</h2>
                                <p>Fai venire voglia agli altri di partire con te.</p>
                            </div>
                        </div>

                        <div class="form-group">
                            <label for="descrizione">
                                Descrizione *
                            </label>

                            <textarea
                                id="descrizione"
                                v-model.trim="viaggio.descrizione"
                                placeholder="Descrivi la tua idea di viaggio, le attività previste e cosa ti piacerebbe fare..."
                                rows="5"
                                maxlength="1000"
                                required
                            ></textarea>
                        </div>

                        <div class="form-group">
                            <label for="programma">
                                Programma indicativo
                            </label>

                            <textarea
                                id="programma"
                                v-model="viaggio.programma"
                                placeholder="Inserisci un'attività per ogni riga..."
                                rows="4"
                            ></textarea>

                            <small>
                                Facoltativo. Puoi inserire un'attività per ogni riga.
                            </small>
                        </div>

                    </div>

                </div>

                <!-- COLONNA LATERALE -->

                <aside class="create-trip-sidebar">

                    <div class="create-form-section create-image-section">

                        <div class="create-section-heading">
                            <span class="create-section-number">04</span>

                            <div>
                                <h2>Immagine del viaggio</h2>
                                <p>Rendi il tuo viaggio riconoscibile.</p>
                            </div>
                        </div>

                        <div class="form-group">
                            <label for="immagine">
                                Indirizzo immagine
                            </label>

                            <input
                                id="immagine"
                                type="url"
                                v-model.trim="viaggio.immagine"
                                placeholder="https://..."
                            >

                            <small>
                                Inserisci un link a un'immagine rappresentativa.
                            </small>
                        </div>

                        <div
                            v-if="viaggio.immagine"
                            class="create-image-preview"
                        >
                            <img
                                :src="viaggio.immagine"
                                alt="Anteprima del viaggio"
                                @error="$event.target.style.display = 'none'"
                                @load="$event.target.style.display = 'block'"
                            >
                        </div>

                    </div>

                    <!-- RIEPILOGO -->

                    <div class="create-trip-summary">

                        <span class="summary-eyebrow">
                            IL TUO VIAGGIO
                        </span>

                        <h3>
                            {{ viaggio.destinazione || 'La tua prossima meta' }}
                        </h3>

                        <p>
                            {{ viaggio.paese || 'Paese da definire' }}
                        </p>

                        <div class="summary-divider"></div>

                        <div class="summary-row">
                            <span>Categoria</span>
                            <strong>
                                {{ viaggio.categoria || 'Da scegliere' }}
                            </strong>
                        </div>

                        <div class="summary-row">
                            <span>Budget</span>
                            <strong>
                                {{ viaggio.prezzo ? viaggio.prezzo + ' €' : 'Da definire' }}
                            </strong>
                        </div>

                        <div class="summary-row">
                            <span>Partecipanti</span>
                            <strong>
                                {{ viaggio.postiMassimi }}
                            </strong>
                        </div>

                    </div>

                </aside>

                <!-- MESSAGGIO DI ERRORE -->

                <p
                    v-if="errore"
                    class="create-form-error"
                    role="alert"
                >
                    {{ errore }}
                </p>

                <!-- PULSANTI -->

                <div class="create-form-actions">

                    <button
                        type="button"
                        class="create-cancel-button"
                        @click="annullaCreazione"
                    >
                        Annulla
                    </button>

                    <button
                        type="submit"
                        class="create-publish-button"
                    >
                        Salva viaggio
                        <span>→</span>
                    </button>

                </div>

            </form>

            <!-- CONFERMA CREAZIONE -->

            <div
                v-else
                class="trip-created-confirmation"
            >

                <div class="created-success-icon">
                    ✓
                </div>

                <span class="eyebrow">
                    TUTTO PRONTO
                </span>

                <h2>
                    Il tuo viaggio è stato salvato!
                </h2>

                <p>
                    Hai creato il viaggio per
                    <strong>{{ nuovoViaggio.destinazione }}</strong>.
                    Ora è disponibile in Esplora e nella sezione
                    I miei viaggi.
                </p>

                <div class="created-trip-summary">
                    <span>{{ nuovoViaggio.paese }}</span>
                    <strong>{{ nuovoViaggio.destinazione }}</strong>
                    <span>{{ nuovoViaggio.prezzo }} € · a persona</span>
                </div>

                <div class="created-confirmation-actions">

                    <button
                        type="button"
                        class="create-publish-button"
                        @click="annullaCreazione"
                    >
                        Torna a Esplora
                    </button>

                    <button
                        type="button"
                        class="create-another-button"
                        @click="creaAltroViaggio"
                    >
                        Crea un altro viaggio
                    </button>

                </div>

            </div>

        </section>
    `
};
