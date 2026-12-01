export default {
    data() {
        return {
            sezioneAttiva: 'organizzati',

            viaggiOrganizzati: [
                {
                    id: 1,
                    destinazione: 'Barcellona',
                    paese: 'Spagna',
                    immagine: 'https://images.unsplash.com/photo-1583422409516-2895a77efded',
                    dataPartenza: '15 Giugno 2027',
                    dataRitorno: '20 Giugno 2027',
                    prezzo: 350,
                    partecipanti: 3,
                    postiMassimi: 6,
                    stato: 'Pubblicato'
                },

                {
                    id: 2,
                    destinazione: 'Lisbona',
                    paese: 'Portogallo',
                    immagine: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b',
                    dataPartenza: '10 Luglio 2027',
                    dataRitorno: '16 Luglio 2027',
                    prezzo: 420,
                    partecipanti: 2,
                    postiMassimi: 5,
                    stato: 'Pubblicato'
                }
            ],

            viaggiRichiesti: [
                {
                    id: 3,
                    destinazione: 'Sardegna',
                    paese: 'Italia',
                    immagine: 'https://images.unsplash.com/photo-1533105079780-92b9be482077',
                    dataPartenza: '5 Agosto 2027',
                    dataRitorno: '12 Agosto 2027',
                    prezzo: 500,
                    organizzatore: 'Giulia Verdi',
                    stato: 'In attesa'
                },

                {
                    id: 4,
                    destinazione: 'Dolomiti',
                    paese: 'Italia',
                    immagine: 'https://images.unsplash.com/photo-1519681393784-d120267933ba',
                    dataPartenza: '20 Luglio 2027',
                    dataRitorno: '25 Luglio 2027',
                    prezzo: 280,
                    organizzatore: 'Andrea Neri',
                    stato: 'Accettata'
                },

                {
                    id: 5,
                    destinazione: 'Roma',
                    paese: 'Italia',
                    immagine: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5',
                    dataPartenza: '10 Settembre 2027',
                    dataRitorno: '13 Settembre 2027',
                    prezzo: 200,
                    organizzatore: 'Marco Rossi',
                    stato: 'Rifiutata'
                }
            ]
        };
    },

    computed: {
        viaggiVisualizzati() {
            if (this.sezioneAttiva === 'organizzati') {
                return this.viaggiOrganizzati;
            }

            return this.viaggiRichiesti;
        },

        numeroViaggiOrganizzati() {
            return this.viaggiOrganizzati.length;
        },

        numeroRichieste() {
            return this.viaggiRichiesti.length;
        }
    },

    methods: {
        cambiaSezione(sezione) {
            this.sezioneAttiva = sezione;
        },

        apriDettaglio(viaggio) {
            this.$router.push({
                name: 'dettaglio-viaggio',
                params: {
                    id: viaggio.id
                }
            });
        },

        modificaViaggio(viaggio) {
            this.$router.push({
                name: 'modifica-viaggio',
                params: {
                    id: viaggio.id
                }
            });
        },

        annullaRichiesta(viaggio) {
            const conferma = confirm(
                'Vuoi davvero annullare la richiesta per questo viaggio?'
            );

            if (!conferma) {
                return;
            }

            this.viaggiRichiesti = this.viaggiRichiesti.filter(
                elemento => elemento.id !== viaggio.id
            );

            alert('Richiesta annullata.');
        },

        eliminaViaggio(viaggio) {
            const conferma = confirm(
                'Vuoi davvero eliminare questo viaggio?'
            );

            if (!conferma) {
                return;
            }

            this.viaggiOrganizzati = this.viaggiOrganizzati.filter(
                elemento => elemento.id !== viaggio.id
            );

            alert('Viaggio eliminato.');
        },

        creaViaggio() {
            this.$router.push('/crea-viaggio');
        }
    },

    template: `
        <section class="my-trips-page">

            <div class="my-trips-heading">

                <span class="eyebrow">LA TUA AREA PERSONALE</span>

                <h1>I miei viaggi.</h1>

                <p>
                    Organizza le tue partenze e tieni sotto controllo
                    i viaggi a cui hai richiesto di partecipare.
                </p>

            </div>

            <div class="my-trips-summary">

                <div class="summary-item">
                    <span>Viaggi organizzati</span>
                    <strong>{{ numeroViaggiOrganizzati }}</strong>
                </div>

                <div class="summary-item">
                    <span>Richieste inviate</span>
                    <strong>{{ numeroRichieste }}</strong>
                </div>

            </div>

            <div class="my-trips-tabs">

                <button
                    type="button"
                    :class="{
                        active: sezioneAttiva === 'organizzati'
                    }"
                    @click="cambiaSezione('organizzati')">

                    Organizzati
                    <span>{{ numeroViaggiOrganizzati }}</span>

                </button>

                <button
                    type="button"
                    :class="{
                        active: sezioneAttiva === 'richiesti'
                    }"
                    @click="cambiaSezione('richiesti')">

                    Le mie richieste
                    <span>{{ numeroRichieste }}</span>

                </button>

            </div>

            <div class="my-trips-content">

                <div class="my-trips-list-heading">

                    <h2>
                        {{ sezioneAttiva === 'organizzati'
                            ? 'Viaggi che hai organizzato'
                            : 'Viaggi a cui vuoi partecipare'
                        }}
                    </h2>

                    <button
                        v-if="sezioneAttiva === 'organizzati'"
                        type="button"
                        class="create-trip-button"
                        @click="creaViaggio">

                        + Crea un viaggio

                    </button>

                </div>

                <div
                    v-if="viaggiVisualizzati.length > 0"
                    class="my-trips-list">

                    <article
                        v-for="viaggio in viaggiVisualizzati"
                        :key="viaggio.id"
                        class="my-trip-card">

                        <img
                            :src="viaggio.immagine"
                            :alt="'Foto di ' + viaggio.destinazione"
                            class="my-trip-image"
                        >

                        <div class="my-trip-info">

                            <div class="my-trip-title">

                                <h3>
                                    {{ viaggio.destinazione }},
                                    {{ viaggio.paese }}
                                </h3>

                                <span
                                    v-if="sezioneAttiva === 'organizzati'"
                                    class="trip-status published">

                                    {{ viaggio.stato }}

                                </span>

                                <span
                                    v-else
                                    class="trip-status"
                                    :class="{
                                        pending: viaggio.stato === 'In attesa',
                                        accepted: viaggio.stato === 'Accettata',
                                        rejected: viaggio.stato === 'Rifiutata'
                                    }">

                                    {{ viaggio.stato }}

                                </span>

                            </div>

                            <p>
                                {{ viaggio.dataPartenza }} -
                                {{ viaggio.dataRitorno }}
                            </p>

                            <div class="my-trip-details">

                                <span>
                                    {{ viaggio.prezzo }} € a persona
                                </span>

                                <span
                                    v-if="sezioneAttiva === 'organizzati'">

                                    {{ viaggio.partecipanti }}/{{ viaggio.postiMassimi }}
                                    partecipanti

                                </span>

                                <span v-else>
                                    Organizzato da {{ viaggio.organizzatore }}
                                </span>

                            </div>

                            <div class="my-trip-actions">

                                <button
                                    type="button"
                                    @click="apriDettaglio(viaggio)">

                                    Visualizza dettagli

                                </button>

                                <template
                                    v-if="sezioneAttiva === 'organizzati'">

                                    <button
                                        type="button"
                                        @click="modificaViaggio(viaggio)">

                                        Modifica

                                    </button>

                                    <button
                                        type="button"
                                        @click="eliminaViaggio(viaggio)">

                                        Elimina

                                    </button>

                                </template>

                                <button
                                    v-else-if="viaggio.stato === 'In attesa'"
                                    type="button"
                                    @click="annullaRichiesta(viaggio)">

                                    Annulla richiesta

                                </button>

                            </div>

                        </div>

                    </article>

                </div>

                <div
                    v-else
                    class="empty-trips">

                    <h3>
                        {{ sezioneAttiva === 'organizzati'
                            ? 'Non hai ancora organizzato viaggi'
                            : 'Non hai ancora inviato richieste'
                        }}
                    </h3>

                    <p>
                        {{ sezioneAttiva === 'organizzati'
                            ? 'Crea il tuo primo viaggio e trova altri studenti con cui partire.'
                            : 'Esplora i viaggi disponibili e trova la prossima destinazione.'
                        }}
                    </p>

                    <button
                        type="button"
                        @click="sezioneAttiva === 'organizzati'
                            ? creaViaggio()
                            : $router.push('/esplora')">

                        {{ sezioneAttiva === 'organizzati'
                            ? 'Crea un viaggio'
                            : 'Esplora i viaggi'
                        }}

                    </button>

                </div>

            </div>

        </section>
    `
};
