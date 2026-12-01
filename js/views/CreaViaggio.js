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
            errore: ''
        };
    },

    computed: {
        dateValide() {
            if (!this.viaggio.dataPartenza || !this.viaggio.dataRitorno) {
                return true;
            }

            return this.viaggio.dataRitorno > this.viaggio.dataPartenza;
        }
    },

    methods: {
        pubblicaViaggio() {
            this.errore = '';

            if (!this.dateValide) {
                this.errore = 'La data di ritorno deve essere successiva alla partenza.';
                return;
            }

            if (Number(this.viaggio.prezzo) <= 0) {
                this.errore = 'Inserisci un budget maggiore di zero.';
                return;
            }

            const nuovoViaggio = {
                ...this.viaggio,
                id: Date.now(),
                prezzo: Number(this.viaggio.prezzo),
                postiMassimi: Number(this.viaggio.postiMassimi),
                partecipanti: 1,
                organizzatore: 'Utente attuale',
                descrizione: this.viaggio.descrizione.trim(),
                programma: this.viaggio.programma
                    .split('\n')
                    .map(attivita => attivita.trim())
                    .filter(attivita => attivita !== '')
            };

            console.log('Nuovo viaggio:', nuovoViaggio);

            this.viaggioCreato = true;

            alert('Viaggio creato correttamente!');
        },

        annullaCreazione() {
            this.$router.push('/esplora');
        }
    },

    template: `
        <section class="create-trip-page">

            <div class="create-trip-heading">

                <span class="eyebrow">ORGANIZZA LA TUA PROSSIMA AVVENTURA</span>

                <h1>
                    Crea un nuovo viaggio.
                </h1>

                <p>
                    Hai già una meta in mente?
                    Condividila con altri studenti e trova
                    persone con cui partire.
                </p>

            </div>

            <form
                v-if="!viaggioCreato"
                class="create-trip-form"
                @submit.prevent="pubblicaViaggio">

                <div class="form-section">

                    <h2>Informazioni generali</h2>

                    <p>
                        Inizia raccontando dove vuoi andare.
                    </p>

                    <div class="form-group">

                        <label for="destinazione">
                            Destinazione
                        </label>

                        <input
                            id="destinazione"
                            type="text"
                            v-model.trim="viaggio.destinazione"
                            placeholder="Es. Barcellona"
                            required
                        >

                    </div>

                    <div class="form-group">

                        <label for="paese">
                            Paese
                        </label>

                        <input
                            id="paese"
                            type="text"
                            v-model.trim="viaggio.paese"
                            placeholder="Es. Spagna"
                            required
                        >

                    </div>

                    <div class="form-group">

                        <label for="categoria">
                            Tipologia di viaggio
                        </label>

                        <select
                            id="categoria"
                            v-model="viaggio.categoria"
                            required>

                            <option value="" disabled>
                                Seleziona una categoria
                            </option>

                            <option
                                v-for="categoria in categorie"
                                :key="categoria"
                                :value="categoria">

                                {{ categoria }}

                            </option>

                        </select>

                    </div>

                </div>

                <div class="form-section">

                    <h2>Date e budget</h2>

                    <p>
                        Inserisci le informazioni principali
                        per organizzare il viaggio.
                    </p>

                    <div class="form-group">

                        <label for="data-partenza">
                            Data di partenza
                        </label>

                        <input
                            id="data-partenza"
                            type="date"
                            v-model="viaggio.dataPartenza"
                            required
                        >

                    </div>

                    <div class="form-group">

                        <label for="data-ritorno">
                            Data di ritorno
                        </label>

                        <input
                            id="data-ritorno"
                            type="date"
                            v-model="viaggio.dataRitorno"
                            :min="viaggio.dataPartenza"
                            required
                        >

                    </div>

                    <div class="form-group">

                        <label for="prezzo">
                            Budget indicativo per persona (€)
                        </label>

                        <input
                            id="prezzo"
                            type="number"
                            v-model="viaggio.prezzo"
                            min="1"
                            placeholder="Es. 350"
                            required
                        >

                    </div>

                    <div class="form-group">

                        <label for="posti">
                            Numero massimo di partecipanti
                        </label>

                        <input
                            id="posti"
                            type="number"
                            v-model="viaggio.postiMassimi"
                            min="2"
                            max="20"
                            required
                        >

                        <small>
                            Il numero comprende anche te, che organizzi il viaggio.
                        </small>

                    </div>

                </div>

                <div class="form-section">

                    <h2>Racconta il tuo viaggio</h2>

                    <p>
                        Aiuta gli altri studenti a capire
                        perché dovrebbero unirsi a te.
                    </p>

                    <div class="form-group">

                        <label for="descrizione">
                            Descrizione
                        </label>

                        <textarea
                            id="descrizione"
                            v-model.trim="viaggio.descrizione"
                            placeholder="Descrivi il viaggio, le attività previste e cosa ti piacerebbe fare..."
                            rows="5"
                            required>
                        </textarea>

                    </div>

                    <div class="form-group">

                        <label for="programma">
                            Programma indicativo
                        </label>

                        <textarea
                            id="programma"
                            v-model="viaggio.programma"
                            placeholder="Inserisci un'attività per ogni riga..."
                            rows="5">
                        </textarea>

                        <small>
                            Questo campo è facoltativo.
                            Puoi inserire un'attività per ogni riga.
                        </small>

                    </div>

                    <div class="form-group">

                        <label for="immagine">
                            Immagine del viaggio (URL)
                        </label>

                        <input
                            id="immagine"
                            type="url"
                            v-model.trim="viaggio.immagine"
                            placeholder="https://..."
                        >

                        <small>
                            Puoi inserire il link di un'immagine rappresentativa.
                        </small>

                    </div>

                </div>

                <p
                    v-if="errore"
                    class="form-error">

                    {{ errore }}

                </p>

                <div class="form-actions">

                    <button
                        type="button"
                        class="cancel-button"
                        @click="annullaCreazione">

                        Annulla

                    </button>

                    <button
                        type="submit"
                        class="publish-button">

                        Pubblica viaggio

                    </button>

                </div>

            </form>

            <div
                v-else
                class="trip-created-confirmation">

                <h2>Il tuo viaggio è pronto!</h2>

                <p>
                    Hai creato correttamente il viaggio.
                    Ora potrai condividerlo con gli altri studenti.
                </p>

                <button
                    type="button"
                    @click="annullaCreazione">

                    Torna a Esplora

                </button>

            </div>

        </section>
    `
};
