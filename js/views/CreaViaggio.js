import { caricaCategorie, creaViaggio, adattaViaggio, giorniMancanti } from '../data.js';

function viaggioVuoto() {
    return {
        destinazione: '',
        paese: '',
        categoria: '',
        dataPartenza: '',
        dataRitorno: '',
        prezzo: '',
        postiMinimi: 2,
        postiMassimi: 4,
        mezzo: '',
        alloggio: '',
        tipoIscrizione: 'libera',
        immagine: '',
        descrizione: '',
        programma: ''
    };
}

export default {
    data() {
        return {
            viaggio: viaggioVuoto(),

            categorie: [],          // arrivano da GET /api/categorie: [{ id, nome }]
            mezzi: [
                { valore: 'treno', nome: 'Treno' },
                { valore: 'aereo', nome: 'Aereo' },
                { valore: 'auto', nome: 'Auto' },
                { valore: 'pullman', nome: 'Pullman' },
                { valore: 'altro', nome: 'Altro' }
            ],

            viaggioCreato: false,
            occupato: false,
            errore: '',
            nuovoViaggio: null,
            confermaAperta: false,
            datiViaggio: null
        };
    },

    async mounted() {
        try {
            this.categorie = await caricaCategorie();
        } catch (e) {
            this.errore = 'Impossibile caricare le categorie: ' + e.message;
        }
    },

    // porta il focus sul messaggio, così lo vede (e lo sente) chiunque
    watch: {
        errore(testo) {
            if (testo) this.$nextTick(() => this.$refs.messaggioErrore?.focus());
        },
        viaggioCreato(creato) {
            if (creato) this.$nextTick(() => this.$refs.titoloConferma.focus());
        },
        confermaAperta(aperta) {
            if (aperta) {
                this.$nextTick(() => {
                    this.$refs.dialogConferma?.showModal();
                    this.$refs.pulsanteTorna?.focus();
                });
            } else if (this.$refs.dialogConferma?.open) {
                this.$refs.dialogConferma.close();
            }
        }
    },

    computed: {
        nomeCategoria() {
            const trovata = this.categorie.find(c => Number(c.id) === this.viaggio.categoria);
            return trovata ? trovata.nome : '';
        }
    },

    methods: {
        // Converte GG/MM/AAAA in AAAA-MM-GG. Restituisce null se la data non e' valida.
        convertiData(data) {
            if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data)) return null;

            const parti = data.split('/');
            const giorno = Number(parti[0]);
            const mese = Number(parti[1]);
            const anno = Number(parti[2]);

            // Date corregge da sola le date sbagliate (31/02 diventa 03/03):
            // se giorno o mese cambiano vuol dire che la data non esiste.
            const verifica = new Date(anno, mese - 1, giorno);
            if (verifica.getDate() !== giorno || verifica.getMonth() !== mese - 1) {
                return null;
            }

            return parti[2] + '-' + parti[1] + '-' + parti[0];
        },

        // Controlla il form e invia il viaggio al server (POST /api/viaggi)
        async pubblicaViaggio() {
            this.errore = '';

            const prezzo = Number(this.viaggio.prezzo);
            const posti = Number(this.viaggio.postiMassimi);
            const minimo = Number(this.viaggio.postiMinimi);
            const dataPartenza = this.convertiData(this.viaggio.dataPartenza);
            const dataRitorno = this.convertiData(this.viaggio.dataRitorno);

            // Controlli lato client: migliorano l'esperienza, ma PHP ricontrolla tutto.
            if (!dataPartenza || !dataRitorno) {
                this.errore = 'Inserisci date valide nel formato GG/MM/AAAA.';
                return;
            }
            // le iscrizioni chiudono una settimana prima: la partenza deve essere tra almeno 7 giorni
            if (giorniMancanti(dataPartenza) < 7) {
                this.errore = 'La partenza deve essere tra almeno 7 giorni: le iscrizioni chiudono una settimana prima.';
                return;
            }
            if (dataRitorno < dataPartenza) {
                this.errore = 'La data di ritorno non può essere prima della partenza.';
                return;
            }
            if (!Number.isFinite(prezzo) || prezzo <= 0) {
                this.errore = 'Inserisci un budget maggiore di zero.';
                return;
            }
            if (!Number.isInteger(posti) || posti < 2 || posti > 20) {
                this.errore = 'Il numero di partecipanti deve essere compreso tra 2 e 20.';
                return;
            }
            if (!Number.isInteger(minimo) || minimo < 2 || minimo > posti) {
                this.errore = 'Il minimo di partecipanti deve essere almeno 2 e non superare il massimo.';
                return;
            }
            if (
                !this.viaggio.destinazione.trim() ||
                !this.viaggio.paese.trim() ||
                !this.viaggio.categoria ||
                !this.viaggio.mezzo ||
                !this.viaggio.alloggio.trim() ||
                !this.viaggio.descrizione.trim()
            ) {
                this.errore = 'Completa tutti i campi obbligatori.';
                return;
            }

            // Nomi dei campi uguali alle colonne del database
            const dati = {
                destinazione: this.viaggio.destinazione.trim(),
                paese: this.viaggio.paese.trim(),
                categoria: this.viaggio.categoria,
                data_inizio: dataPartenza,
                data_fine: dataRitorno,
                budget_indicativo: prezzo,
                min_partecipanti: minimo,
                max_partecipanti: posti,
                mezzo_trasporto: this.viaggio.mezzo,
                alloggio: this.viaggio.alloggio.trim(),
                tipo_iscrizione: this.viaggio.tipoIscrizione,
                foto_copertina: this.viaggio.immagine.trim(),
                descrizione: this.viaggio.descrizione.trim(),
                programma: this.viaggio.programma.trim()
            };

            this.datiViaggio = dati;
            this.confermaAperta = true;
        },

        // Torna alla pagina Esplora
        annullaCreazione() {
            this.$router.push('/esplora');
        },

        apriViaggio() {
            this.$router.push({ name: 'dettaglio-viaggio', params: { id: this.nuovoViaggio.id } });
        },

        // Prepara il modulo per creare un altro viaggio
        creaAltroViaggio() {
            this.viaggio = viaggioVuoto();
            this.nuovoViaggio = null;
            this.viaggioCreato = false;
            this.errore = '';
        },

        // Chiude il popup e torna al modulo
        chiudiConferma() {
        this.confermaAperta = false;

        this.$nextTick(() => {
            this.$refs.pulsanteSalva?.focus();
        });
    },

        // Conferma effettivamente la creazione del viaggio
        async confermaCreazione() {
            this.confermaAperta = false;
            this.occupato = true;
            this.errore = '';

            try {
                this.nuovoViaggio = adattaViaggio(
                    await creaViaggio(this.datiViaggio)
                );

                this.viaggioCreato = true;
                this.datiViaggio = null;

            } catch (e) {
                if (e.campi) {
                    this.errore = Object.values(e.campi).join(' ');
                } else {
                    this.errore = e.message;
                }

            } finally {
                this.occupato = false;
            }
        },

        // Conferma effettivamente la creazione del viaggio
        async confermaCreazione() {
            this.confermaAperta = false;
            this.occupato = true;
            this.errore = '';

            try {
                this.nuovoViaggio = adattaViaggio(
                    await creaViaggio(this.datiViaggio)
                );

                this.viaggioCreato = true;
                this.datiViaggio = null;

            } catch (e) {
                if (e.campi) {
                    this.errore = Object.values(e.campi).join(' ');
                } else {
                    this.errore = e.message;
                }

            } finally {
                this.occupato = false;
            }
        },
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

                <p class="create-required-note">
                    I campi con * sono obbligatori.
                </p>

            </div>

            <!-- FORM DI CREAZIONE -->

            <form
                v-if="!viaggioCreato"
                class="create-trip-form"
                @submit.prevent="pubblicaViaggio">

                <!-- COLONNA PRINCIPALE -->

                <section class="create-trip-main">

                    <!-- SEZIONE 1: INFORMAZIONI GENERALI -->

                    <div class="create-form-section">

                        <div class="create-section-heading">
                            <span class="create-section-number" aria-hidden="true">01</span>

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
                                    autocomplete="off"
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
                                    autocomplete="off"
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
                                    autocomplete="off"
                                    v-model="viaggio.categoria"
                                    required
                                >
                                    <option value="" disabled>
                                        Seleziona una categoria
                                    </option>

                                    <option
                                        v-for="categoria in categorie"
                                        :key="categoria.id"
                                        :value="Number(categoria.id)"
                                    >
                                        {{ categoria.nome }}
                                    </option>
                                </select>
                            </div>

                            <div class="form-group">
                                <label for="mezzo">
                                    Mezzo di trasporto *
                                </label>

                                <select
                                    id="mezzo"
                                    autocomplete="off"
                                    v-model="viaggio.mezzo"
                                    required
                                >
                                    <option value="" disabled>
                                        Seleziona un mezzo
                                    </option>

                                    <option
                                        v-for="mezzo in mezzi"
                                        :key="mezzo.valore"
                                        :value="mezzo.valore"
                                    >
                                        {{ mezzo.nome }}
                                    </option>
                                </select>
                            </div>

                            <div class="form-group">
                                <label for="alloggio">
                                    Alloggio *
                                </label>

                                <input
                                    id="alloggio"
                                    autocomplete="off"
                                    type="text"
                                    v-model.trim="viaggio.alloggio"
                                    placeholder="Es. Ostello in centro"
                                    maxlength="150"
                                    required
                                >
                            </div>

                            <div class="form-group form-group-full">
                                <label for="tipo-iscrizione">
                                    Chi può partecipare? *
                                </label>

                                <select
                                    id="tipo-iscrizione"
                                    autocomplete="off"
                                    v-model="viaggio.tipoIscrizione"
                                >
                                    <option value="libera">Iscrizione libera: chiunque entra subito</option>
                                    <option value="approvazione">Su approvazione: decido io chi accettare</option>
                                </select>
                            </div>

                            <div class="form-group form-group-full">
                                <label for="immagine">
                                    Immagine del viaggio
                                </label>

                                <input
                                    id="immagine"
                                    autocomplete="off"
                                    type="url"
                                    v-model.trim="viaggio.immagine"
                                    placeholder="https://..."
                                    maxlength="255"
                                    aria-describedby="immagine-help"
                                >

                                <small id="immagine-help">
                                    Facoltativo. Incolla il link di un'immagine della meta.
                                </small>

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

                        </div>

                    </div>

                    <!-- SEZIONE 2: DATE E BUDGET -->

                    <div class="create-form-section">

                        <div class="create-section-heading">
                            <span class="create-section-number" aria-hidden="true">02</span>

                            <div>
                                <h2>Date e budget</h2>
                                <p>Definisci i dettagli organizzativi.</p>
                            </div>
                        </div>

                        <div class="create-form-grid">

                            <div class="form-group">
                                <label for="data-partenza">
                                    Data di partenza (GG/MM/AAAA) *
                                </label>

                                <input
                                    id="data-partenza"
                                    autocomplete="off"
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
                                    Data di ritorno (GG/MM/AAAA) *
                                </label>

                                <input
                                    id="data-ritorno"
                                    autocomplete="off"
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
                                    autocomplete="off"
                                    type="number"
                                    v-model="viaggio.prezzo"
                                    min="1"
                                    step="1"
                                    placeholder="Es. 350"
                                    aria-describedby="prezzo-help"
                                    required
                                >

                                <small id="prezzo-help">
                                    Inserisci una stima del costo complessivo.
                                </small>
                            </div>

                            <div class="form-group">
                                <label for="posti">
                                    Numero massimo partecipanti *
                                </label>

                                <input
                                    id="posti"
                                    autocomplete="off"
                                    type="number"
                                    v-model.number="viaggio.postiMassimi"
                                    min="2"
                                    max="20"
                                    step="1"
                                    aria-describedby="posti-help"
                                    required
                                >

                                <small id="posti-help">
                                    Il numero comprende anche te.
                                </small>
                            </div>

                            <div class="form-group">
                                <label for="posti-minimi">
                                    Numero minimo partecipanti *
                                </label>

                                <input
                                    id="posti-minimi"
                                    autocomplete="off"
                                    type="number"
                                    v-model.number="viaggio.postiMinimi"
                                    min="2"
                                    :max="viaggio.postiMassimi"
                                    step="1"
                                    aria-describedby="posti-minimi-help"
                                    required
                                >

                                <small id="posti-minimi-help">
                                    Le iscrizioni chiudono una settimana prima della partenza:
                                    se non si raggiunge il minimo, il viaggio viene annullato.
                                </small>
                            </div>

                        </div>

                    </div>

                    <!-- SEZIONE 3: DESCRIZIONE -->

                    <div class="create-form-section">

                        <div class="create-section-heading">
                            <span class="create-section-number" aria-hidden="true">03</span>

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
                                autocomplete="off"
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
                                autocomplete="off"
                                v-model="viaggio.programma"
                                placeholder="Inserisci un'attività per ogni riga..."
                                rows="4"
                                aria-describedby="programma-help"
                            ></textarea>

                            <small id="programma-help">
                                Facoltativo. Puoi inserire un'attività per ogni riga.
                            </small>
                        </div>

                    </div>

                </section>

                <!-- COLONNA LATERALE: RIEPILOGO -->

                <aside class="create-trip-sidebar">

                    <div class="create-trip-summary">

                        <span class="summary-eyebrow">
                            IL TUO VIAGGIO
                        </span>

                        <h2>
                            {{ viaggio.destinazione || 'La tua prossima meta' }}
                        </h2>

                        <p>
                            {{ viaggio.paese || 'Paese da definire' }}
                        </p>

                        <div class="summary-divider"></div>

                        <div class="summary-row">
                            <span>Categoria</span>
                            <strong>
                                {{ nomeCategoria || 'Da scegliere' }}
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
                                {{ viaggio.postiMinimi }}–{{ viaggio.postiMassimi }}
                            </strong>
                        </div>

                    </div>

                </aside>

                <!-- MESSAGGIO DI ERRORE -->

                <p
                    v-if="errore"
                    class="create-form-error"
                    ref="messaggioErrore"
                    tabindex="-1"
                    role="alert"
                >
                    {{ errore }}
                </p>

                <!-- PULSANTI -->

                <footer class="create-form-actions">

                    <button
                        type="button"
                        class="create-cancel-button"
                        @click="annullaCreazione"
                    >
                        Annulla
                    </button>

                    <button
                        ref="pulsanteSalva"
                        type="submit"
                        class="create-publish-button"
                        :disabled="occupato"
                    >
                        {{ occupato ? 'Salvataggio...' : 'Salva viaggio' }}
                        <span aria-hidden="true">→</span>
                    </button>

                </footer>

            </form>

            <!-- CONFERMA CREAZIONE -->

            <div
                v-else
                class="trip-created-confirmation"
                role="status"
            >

                <div class="created-success-icon" aria-hidden="true">
                    ✓
                </div>

                <span class="eyebrow">
                    TUTTO PRONTO
                </span>

                <h2 ref="titoloConferma" tabindex="-1">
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
                        @click="apriViaggio"
                    >
                        Vai al viaggio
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

            <!-- POPUP CONFERMA PUBBLICAZIONE -->

            <dialog
                ref="dialogConferma"
                class="publish-dialog"
                aria-labelledby="dialog-titolo"
                aria-describedby="dialog-descrizione"
                @cancel.prevent="chiudiConferma"
            >
                <div class="publish-dialog-content">

                    <span class="publish-dialog-eyebrow">
                        ULTIMO CONTROLLO
                    </span>

                    <h2 id="dialog-titolo">
                        Pubblicare questo viaggio?
                    </h2>

                    <p id="dialog-descrizione">
                        Stai per rendere disponibile il tuo viaggio agli altri studenti.
                        Controlla che i dati siano corretti prima di procedere.
                    </p>

                    <div class="publish-dialog-summary">
                        <strong>
                            {{ viaggio.destinazione }}
                        </strong>

                        <span>
                            {{ viaggio.paese }}
                        </span>

                        <span>
                            {{ viaggio.dataPartenza }} – {{ viaggio.dataRitorno }}
                        </span>

                        <span>
                            Budget: {{ viaggio.prezzo }} € a persona
                        </span>
                    </div>

                    <div class="publish-dialog-actions">

                        <button
                            ref="pulsanteTorna"
                            type="button"
                            class="create-cancel-button"
                            @click="chiudiConferma"
                        >
                            Torna al modulo
                        </button>

                        <button
                            type="button"
                            class="create-publish-button"
                            :disabled="occupato"
                            @click="confermaCreazione"
                        >
                            {{ occupato ? 'Pubblicazione...' : 'Conferma e pubblica' }}
                        </button>

                    </div>

                </div>
            </dialog>

        </section>
    `
};