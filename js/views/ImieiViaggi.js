import { getViaggiCreati } from './Viaggi.js';

export default {
    data() {
        return {
            sezioneAttiva: 'partecipo',

            // Viaggi a cui l'utente ha chiesto di partecipare
            viaggiPartecipazione: [
                {
                    id: 1,
                    destinazione: 'Cinque Terre',
                    titolo: 'Un weekend tra i borghi',
                    dataLabel: '17–19 lug 2026',
                    stato: 'Confermato',
                    statoClasse: 'confirmed',
                    descrizioneStato: 'Il tuo posto nel gruppo è confermato.',
                    illustrazione: 'borghi'
                },

                {
                    id: 4,
                    destinazione: 'Dolomiti',
                    titolo: 'Relax in alta quota',
                    dataLabel: '24–26 lug 2026',
                    stato: 'In attesa',
                    statoClasse: 'pending',
                    descrizioneStato: 'L’organizzatore deve approvare la richiesta.',
                    illustrazione: 'montagna'
                },

                {
                    id: 2,
                    destinazione: 'Barcellona',
                    titolo: 'Arte, tapas e nuove amicizie',
                    dataLabel: '4–8 ago 2026',
                    stato: 'Rifiutato',
                    statoClasse: 'rejected',
                    descrizioneStato: 'La tua richiesta non è stata accolta.',
                    illustrazione: 'citta'
                },

                {
                    id: 3,
                    destinazione: 'Firenze',
                    titolo: 'Una giornata fuori dai libri',
                    dataLabel: '12 lug 2026',
                    stato: 'Annullato',
                    statoClasse: 'cancelled',
                    descrizioneStato: 'Minimo partecipanti non raggiunto.',
                    illustrazione: 'citta'
                }
            ],

            // Viaggi creati e organizzati dall'utente
            
            viaggiOrganizzati: [
            {
                id: 5,
                destinazione: 'Lisbona',
                titolo: 'Una settimana a Lisbona',
                dataLabel: '10–16 lug 2027',
                stato: 'Pubblicato',
                statoClasse: 'confirmed',
                descrizioneStato: 'Il tuo viaggio è pubblicato e visibile agli altri studenti.',
                illustrazione: 'citta'
            },

            {
                id: 6,
                destinazione: 'Sardegna',
                titolo: 'Estate tra le spiagge',
                dataLabel: '5–12 ago 2027',
                stato: 'In preparazione',
                statoClasse: 'pending',
                descrizioneStato: 'Continua a organizzare la tua prossima partenza.',
                illustrazione: 'mare'
            },

            // Viaggi creati dall'utente
            ...getViaggiCreati().map(viaggio => ({
                id: viaggio.id,
                destinazione: viaggio.destinazione,
                titolo: viaggio.titolo,
                dataLabel: viaggio.dataLabel,
                stato: 'Pubblicato',
                statoClasse: 'confirmed',
                descrizioneStato: 'Il tuo viaggio è pubblicato e visibile agli altri studenti.',
                illustrazione: viaggio.illustrazione
            }))
        ],

        };
    },

    computed: {
        viaggiVisualizzati() {
            if (this.sezioneAttiva === 'partecipo') {
                return this.viaggiPartecipazione;
            }

            return this.viaggiOrganizzati;
        },

        numeroPartecipazioni() {
            return this.viaggiPartecipazione.length;
        },

        numeroOrganizzati() {
            return this.viaggiOrganizzati.length;
        },

        titoloSezione() {
            return this.sezioneAttiva === 'partecipo'
                ? 'Le tue partecipazioni'
                : 'I viaggi che organizzi';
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

        creaViaggio() {
            this.$router.push('/crea-viaggio');
        }
    },

    template: `
        <section class="my-trips-page">

            <!-- INTRODUZIONE -->

            <div class="my-trips-heading">

                <span class="eyebrow">
                    LE TUE PARTENZE
                </span>

                <h1>I miei viaggi</h1>

                <p>
                    Progetti, compagni e ricordi. Tutto qui.
                </p>

            </div>


            <!-- SELEZIONE PARTECIPAZIONI / ORGANIZZATI -->

            <div class="my-trips-tabs" role="tablist">

                <button
                    type="button"
                    role="tab"
                    :aria-selected="sezioneAttiva === 'partecipo'"
                    :class="{ active: sezioneAttiva === 'partecipo' }"
                    @click="cambiaSezione('partecipo')">

                    Partecipo
                    <span>{{ numeroPartecipazioni }}</span>

                </button>

                <button
                    type="button"
                    role="tab"
                    :aria-selected="sezioneAttiva === 'organizzo'"
                    :class="{ active: sezioneAttiva === 'organizzo' }"
                    @click="cambiaSezione('organizzo')">

                    Organizzo
                    <span>{{ numeroOrganizzati }}</span>

                </button>

            </div>


            <!-- CONTENUTO -->

            <div class="my-trips-content">

                <div class="my-trips-list-heading">

                    <h2>{{ titoloSezione }}</h2>

                    <span class="my-trips-count">
                        {{ viaggiVisualizzati.length }}
                        {{ viaggiVisualizzati.length === 1 ? 'viaggio' : 'viaggi' }}
                    </span>

                </div>


                <!-- ELENCO VIAGGI -->

                <div
                    v-if="viaggiVisualizzati.length > 0"
                    class="my-trips-list">

                    <article
                        v-for="viaggio in viaggiVisualizzati"
                        :key="viaggio.id"
                        class="my-trip-card">

                        <!-- INFORMAZIONI PRINCIPALI -->

                        <div class="my-trip-main">

                            <!-- MINI ILLUSTRAZIONE -->

                            <div
                                class="my-trip-image"
                                :class="'illustration-' + viaggio.illustrazione">

                                <svg
                                    viewBox="0 0 120 80"
                                    preserveAspectRatio="xMidYMid meet"
                                    xmlns="http://www.w3.org/2000/svg">

                                    <!-- Sole -->

                                    <circle
                                        cx="94"
                                        cy="19"
                                        r="9"
                                        class="trip-illustration-sun"
                                    />

                                    <!-- Borghi -->

                                    <g v-if="viaggio.illustrazione === 'borghi'"
                                        class="trip-illustration-buildings">

                                        <path d="M12 57V31L23 22L34 31V57Z"/>
                                        <path d="M36 57V25L48 15L60 25V57Z"/>
                                        <path d="M62 57V31L73 21L84 31V57Z"/>

                                        <path d="M18 37V42M42 32V37M68 37V42"/>

                                    </g>

                                    <!-- Montagne -->

                                    <g v-else-if="viaggio.illustrazione === 'montagna'"
                                        class="trip-illustration-mountains">

                                        <path d="M5 65L37 27L68 65Z"/>
                                        <path d="M42 65L77 17L115 65Z"/>
                                        <path d="M29 37L37 27L46 38L39 35L34 40Z"/>
                                        <path d="M67 31L77 17L89 33L80 28L74 35Z"/>

                                    </g>

                                    <!-- Città -->

                                    <g v-else-if="viaggio.illustrazione === 'citta'"
                                        class="trip-illustration-buildings">

                                        <path d="M12 65V35H32V65Z"/>
                                        <path d="M36 65V22H59V65Z"/>
                                        <path d="M63 65V31H84V65Z"/>

                                        <path d="M19 42H23M19 51H23M44 31H49M44 42H49M70 40H75M70 50H75"/>

                                    </g>

                                    <!-- Mare -->

                                    <g v-else
                                        class="trip-illustration-sea">

                                        <path d="M0 49C18 40 31 56 48 48C65 40 79 55 96 47C105 43 112 44 120 47V80H0Z"/>
                                        <path d="M0 60C18 52 31 67 48 59C65 51 79 66 96 58C105 54 112 55 120 58V80H0Z"/>

                                    </g>

                                </svg>

                            </div>


                            <!-- DESTINAZIONE E TITOLO -->

                            <div class="my-trip-info">

                                <span class="my-trip-destination">
                                    {{ viaggio.destinazione }}
                                </span>

                                <h3>
                                    {{ viaggio.titolo }}
                                </h3>

                                <p class="my-trip-date">
                                    {{ viaggio.dataLabel }}
                                </p>

                            </div>

                        </div>


                        <!-- STATO E DETTAGLI -->

                        <div class="my-trip-actions">

                            <span
                                class="my-trip-status"
                                :class="'status-' + viaggio.statoClasse">

                                <span
                                    v-if="viaggio.statoClasse === 'confirmed'"
                                    class="status-icon">
                                    ✓
                                </span>

                                <span
                                    v-else-if="viaggio.statoClasse === 'pending'"
                                    class="status-icon">
                                    ◷
                                </span>

                                <span
                                    v-else-if="viaggio.statoClasse === 'rejected'"
                                    class="status-icon">
                                    ×
                                </span>

                                <span
                                    v-else
                                    class="status-icon">
                                    !
                                </span>

                                {{ viaggio.stato }}

                            </span>

                            <button
                                type="button"
                                class="my-trip-detail-button"
                                @click="apriDettaglio(viaggio)">

                                Dettagli

                                <span aria-hidden="true">›</span>

                            </button>

                        </div>


                        <!-- DESCRIZIONE DELLO STATO -->

                        <p class="my-trip-description">
                            {{ viaggio.descrizioneStato }}
                        </p>

                    </article>

                </div>


                <!-- NESSUN VIAGGIO -->

                <div
                    v-else
                    class="empty-trips">

                    <h3>
                        {{ sezioneAttiva === 'partecipo'
                            ? 'Non hai ancora partecipazioni'
                            : 'Non hai ancora organizzato viaggi'
                        }}
                    </h3>

                    <p>
                        {{ sezioneAttiva === 'partecipo'
                            ? 'Esplora i viaggi disponibili e trova la prossima destinazione.'
                            : 'Crea il tuo primo viaggio e trova altri studenti con cui partire.'
                        }}
                    </p>

                    <button
                        type="button"
                        @click="sezioneAttiva === 'partecipo'
                            ? $router.push('/esplora')
                            : creaViaggio()">

                        {{ sezioneAttiva === 'partecipo'
                            ? 'Esplora i viaggi'
                            : 'Crea un viaggio'
                        }}

                    </button>

                </div>

            </div>

        </section>
    `
};
