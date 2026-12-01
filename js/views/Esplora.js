export default {
    data() {
        return {
            ricerca: '',
            categoriaSelezionata: 'Tutti',

            categorie: [
                'Tutti',
                'Mare',
                'Città',
                'Natura'
            ],

            viaggi: [
                {
                    id: 1,
                    destinazione: 'Barcellona',
                    paese: 'Spagna',
                    immagine: 'https://images.unsplash.com/photo-1583422409516-2895a77efded',
                    dataPartenza: '15 Giugno 2027',
                    dataRitorno: '20 Giugno 2027',
                    prezzo: 350,
                    categoria: 'Città',
                    partecipanti: 3,
                    postiMassimi: 6,
                    organizzatore: 'Martina Rossi',
                    descrizione: 'Alla scoperta di Barcellona tra spiagge, cultura e divertimento.'
                },

                {
                    id: 2,
                    destinazione: 'Lisbona',
                    paese: 'Portogallo',
                    immagine: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b',
                    dataPartenza: '10 Luglio 2027',
                    dataRitorno: '16 Luglio 2027',
                    prezzo: 420,
                    categoria: 'Città',
                    partecipanti: 2,
                    postiMassimi: 5,
                    organizzatore: 'Luca Bianchi',
                    descrizione: 'Una settimana tra i quartieri caratteristici e i panorami di Lisbona.'
                },

                {
                    id: 3,
                    destinazione: 'Sardegna',
                    paese: 'Italia',
                    immagine: 'https://images.unsplash.com/photo-1533105079780-92b9be482077',
                    dataPartenza: '5 Agosto 2027',
                    dataRitorno: '12 Agosto 2027',
                    prezzo: 500,
                    categoria: 'Mare',
                    partecipanti: 4,
                    postiMassimi: 6,
                    organizzatore: 'Giulia Verdi',
                    descrizione: 'Una vacanza al mare tra spiagge, escursioni e relax.'
                },

                {
                    id: 4,
                    destinazione: 'Dolomiti',
                    paese: 'Italia',
                    immagine: 'https://images.unsplash.com/photo-1519681393784-d120267933ba',
                    dataPartenza: '20 Luglio 2027',
                    dataRitorno: '25 Luglio 2027',
                    prezzo: 280,
                    categoria: 'Natura',
                    partecipanti: 2,
                    postiMassimi: 5,
                    organizzatore: 'Andrea Neri',
                    descrizione: 'Un viaggio immersi nella natura, tra trekking e paesaggi di montagna.'
                }
            ]
        };
    },

    computed: {
        viaggiFiltrati() {
            return this.viaggi.filter(viaggio => {

                const corrispondeRicerca =
                    viaggio.destinazione
                        .toLowerCase()
                        .includes(this.ricerca.toLowerCase());

                const corrispondeCategoria =
                    this.categoriaSelezionata === 'Tutti' ||
                    viaggio.categoria === this.categoriaSelezionata;

                const postiDisponibili =
                    viaggio.partecipanti < viaggio.postiMassimi;

                return corrispondeRicerca &&
                       corrispondeCategoria &&
                       postiDisponibili;
            });
        }
    },

    methods: {
        selezionaCategoria(categoria) {
            this.categoriaSelezionata = categoria;
        },

        apriDettaglio(viaggio) {
            this.$router.push({
                name: 'dettaglio-viaggio',
                params: {
                    id: viaggio.id
                }
            });
        },

        creaViaggio() {
            this.$router.push('/crea-viaggio');
        }
    },

    template: `
        <section class="explore-page">

            <div class="explore-heading">

                <span class="eyebrow">SCOPRI NUOVE POSSIBILITÀ</span>

                <h1>
                    Il tuo prossimo viaggio
                    <br>
                    potrebbe essere qui.
                </h1>

                <p>
                    Esplora i viaggi organizzati da altri studenti
                    e trova persone con cui condividere la prossima esperienza.
                </p>

            </div>

            <div class="explore-actions">

                <div class="search-container">

                    <label for="ricerca-viaggio">
                        Dove vuoi andare?
                    </label>

                    <input
                        id="ricerca-viaggio"
                        type="text"
                        v-model="ricerca"
                        placeholder="Cerca una destinazione..."
                    >

                </div>

                <button
                    type="button"
                    class="create-trip-button"
                    @click="creaViaggio">
                    + Crea un viaggio
                </button>

            </div>

            <div class="category-filters">

                <button
                    v-for="categoria in categorie"
                    :key="categoria"
                    type="button"
                    :class="{
                        active: categoriaSelezionata === categoria
                    }"
                    @click="selezionaCategoria(categoria)">

                    {{ categoria }}

                </button>

            </div>

            <div class="trips-heading">

                <h2>Viaggi disponibili</h2>

                <span>
                    {{ viaggiFiltrati.length }} risultati
                </span>

            </div>

            <div
                v-if="viaggiFiltrati.length > 0"
                class="trips-grid">

                <article
                    v-for="viaggio in viaggiFiltrati"
                    :key="viaggio.id"
                    class="trip-card">

                    <img
                        :src="viaggio.immagine"
                        :alt="'Foto di ' + viaggio.destinazione"
                        class="trip-image"
                    >

                    <div class="trip-content">

                        <div class="trip-card-heading">

                            <div>
                                <h3>{{ viaggio.destinazione }}</h3>
                                <span>{{ viaggio.paese }}</span>
                            </div>

                            <span class="trip-category">
                                {{ viaggio.categoria }}
                            </span>

                        </div>

                        <p class="trip-description">
                            {{ viaggio.descrizione }}
                        </p>

                        <div class="trip-info">

                            <span>
                                {{ viaggio.dataPartenza }}
                            </span>

                            <span>
                                {{ viaggio.partecipanti }}/{{ viaggio.postiMassimi }} partecipanti
                            </span>

                        </div>

                        <div class="trip-card-footer">

                            <div class="trip-price">
                                <strong>{{ viaggio.prezzo }} €</strong>
                                <span>a persona</span>
                            </div>

                            <button
                                type="button"
                                @click="apriDettaglio(viaggio)">
                                Scopri il viaggio
                            </button>

                        </div>

                    </div>

                </article>

            </div>

            <div
                v-else
                class="no-trips">

                <h3>Nessun viaggio trovato</h3>

                <p>
                    Prova a modificare la ricerca o selezionare un'altra categoria.
                </p>

            </div>

        </section>
    `
};
