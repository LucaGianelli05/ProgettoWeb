import { caricaMieiViaggi, formattaIntervalloDate, illustrazionePer, giorniMancanti } from '../data.js';

// Etichetta, classe CSS e descrizione per ogni stato dell'iscrizione
const STATI_ISCRIZIONE = {
    confermata: { nome: 'Confermato', classe: 'confirmed', descrizione: 'Il tuo posto nel gruppo è confermato.' },
    in_attesa: { nome: 'In attesa', classe: 'pending', descrizione: 'L’organizzatore deve approvare la richiesta.' },
    rifiutata: { nome: 'Rifiutato', classe: 'rejected', descrizione: 'La tua richiesta non è stata accolta.' },
    rimossa: { nome: 'Rimosso', classe: 'rejected', descrizione: 'Sei stato rimosso dal gruppo.' },
    annullata: { nome: 'Uscito', classe: 'cancelled', descrizione: 'Hai lasciato questo viaggio.' }
};

// Dati comuni alle due liste (destinazione, date, illustrazione)
function adattaBase(v) {
    const categorie = v.categorie ? v.categorie.split(', ') : [];
    let illustrazione = illustrazionePer(categorie);
    if (illustrazione === 'natura') illustrazione = 'montagna';   // nome usato da questa vista

    return {
        id: Number(v.id),
        destinazione: v.destinazione,
        titolo: v.titolo,
        dataLabel: formattaIntervalloDate(v.data_inizio, v.data_fine),
        dataInizio: v.data_inizio,
        illustrazione: illustrazione,
        parto: false   // true se l'utente parte davvero (serve al banner "mancano N giorni")
    };
}

function adattaPartecipazione(v) {
    const viaggio = adattaBase(v);
    const stato = STATI_ISCRIZIONE[v.stato_iscrizione];
    viaggio.stato = stato.nome;
    viaggio.statoClasse = stato.classe;
    viaggio.descrizioneStato = stato.descrizione;
    viaggio.parto = v.stato === 'attivo' && v.stato_iscrizione === 'confermata';

    if (v.stato === 'annullato') {
        viaggio.stato = 'Annullato';
        viaggio.statoClasse = 'cancelled';
        viaggio.descrizioneStato = v.motivo_annullamento;
    }
    return viaggio;
}

function adattaOrganizzato(v) {
    const viaggio = adattaBase(v);
    const richieste = Number(v.richieste_in_attesa);
    viaggio.parto = v.stato === 'attivo';

    if (v.stato === 'annullato') {
        viaggio.stato = 'Annullato';
        viaggio.statoClasse = 'cancelled';
        viaggio.descrizioneStato = v.motivo_annullamento;
    } else if (richieste > 0) {
        viaggio.stato = 'Da gestire';
        viaggio.statoClasse = 'pending';
        viaggio.descrizioneStato = richieste === 1
            ? 'Hai 1 richiesta di partecipazione da valutare.'
            : `Hai ${richieste} richieste di partecipazione da valutare.`;
    } else {
        viaggio.stato = 'Pubblicato';
        viaggio.statoClasse = 'confirmed';
        viaggio.descrizioneStato = 'Il tuo viaggio è pubblicato e visibile agli altri studenti.';
    }
    return viaggio;
}

export default {
    data() {
        return {
            sezioneAttiva: 'partecipo',
            viaggiPartecipazione: [],   // viaggi a cui l'utente partecipa o ha chiesto di partecipare
            viaggiOrganizzati: [],      // viaggi creati e organizzati dall'utente
            caricamento: true,
            errore: ''
        };
    },

    async mounted() {
        try {
            const dati = await caricaMieiViaggi();
            this.viaggiPartecipazione = dati.partecipo
                .filter(v => v.stato_iscrizione !== 'annullata')
                .map(adattaPartecipazione);
            this.viaggiOrganizzati = dati.organizzo.map(adattaOrganizzato);
        } catch (e) {
            this.errore = e.message;
        } finally {
            this.caricamento = false;
        }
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

        // Il prossimo viaggio in cui l'utente parte davvero (per il banner "mancano N giorni")
        prossimaPartenza() {
            const viaggi = this.viaggiPartecipazione.concat(this.viaggiOrganizzati);
            let prossimo = null;

            for (const viaggio of viaggi) {
                if (viaggio.parto && giorniMancanti(viaggio.dataInizio) >= 0) {
                    // il piu' vicino: le date AAAA-MM-GG si possono confrontare come stringhe
                    if (prossimo === null || viaggio.dataInizio < prossimo.dataInizio) {
                        prossimo = viaggio;
                    }
                }
            }

            if (prossimo === null) return null;

            return {
                id: prossimo.id,
                destinazione: prossimo.destinazione,
                giorni: giorniMancanti(prossimo.dataInizio)
            };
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


            <!-- BANNER: QUANTO MANCA ALLA PROSSIMA PARTENZA -->

            <router-link
                v-if="prossimaPartenza"
                :to="{ name: 'dettaglio-viaggio', params: { id: prossimaPartenza.id } }"
                class="departure-banner">

                <span class="departure-banner-days">
                    {{ prossimaPartenza.giorni === 0 ? 'Oggi' : prossimaPartenza.giorni }}
                </span>

                <span>
                    <template v-if="prossimaPartenza.giorni === 0">
                        Si parte oggi per <strong>{{ prossimaPartenza.destinazione }}</strong>!
                    </template>
                    <template v-else>
                        {{ prossimaPartenza.giorni === 1 ? 'Manca 1 giorno' : 'Mancano ' + prossimaPartenza.giorni + ' giorni' }}
                        alla partenza per <strong>{{ prossimaPartenza.destinazione }}</strong>
                    </template>
                </span>

            </router-link>


            <!-- SELEZIONE PARTECIPAZIONI / ORGANIZZATI -->

            <div class="my-trips-tabs" role="group" aria-label="Quali viaggi mostrare">

                <button
                    type="button"
                    :aria-pressed="sezioneAttiva === 'partecipo'"
                    :class="{ active: sezioneAttiva === 'partecipo' }"
                    @click="cambiaSezione('partecipo')">

                    Partecipo
                    <span>{{ numeroPartecipazioni }}</span>

                </button>

                <button
                    type="button"
                    :aria-pressed="sezioneAttiva === 'organizzo'"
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

                <p v-if="caricamento" class="my-trip-description" role="status">
                    Caricamento dei tuoi viaggi...
                </p>

                <p v-else-if="errore" class="my-trip-description" role="alert">
                    {{ errore }}
                </p>

                <div
                    v-else-if="viaggiVisualizzati.length > 0"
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

                                <svg role="presentation" aria-hidden="true"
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
                                    class="status-icon" aria-hidden="true">
                                    ✓
                                </span>

                                <span
                                    v-else-if="viaggio.statoClasse === 'pending'"
                                    class="status-icon" aria-hidden="true">
                                    ◷
                                </span>

                                <span
                                    v-else-if="viaggio.statoClasse === 'rejected'"
                                    class="status-icon" aria-hidden="true">
                                    ×
                                </span>

                                <span
                                    v-else
                                    class="status-icon" aria-hidden="true">
                                    !
                                </span>

                                {{ viaggio.stato }}

                            </span>

                            <button
                                type="button"
                                class="my-trip-detail-button"
                                :aria-label="'Dettagli di ' + viaggio.titolo"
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