export default {
    data() {
        return {
            richiestaInviata: false,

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
                    emailOrganizzatore: 'martina.rossi@studio.unibo.it',
                    descrizione: 'Alla scoperta di Barcellona tra spiagge, cultura e divertimento. L’idea è quella di visitare la città, scoprire i suoi quartieri più caratteristici, provare la cucina locale e trascorrere qualche giornata al mare.',
                    programma: [
                        'Visita della Sagrada Família e del centro storico',
                        'Passeggiata lungo La Rambla e visita al mercato della Boqueria',
                        'Giornata al mare e serata in città'
                    ]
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
                    emailOrganizzatore: 'luca.bianchi@studio.unibo.it',
                    descrizione: 'Una settimana alla scoperta di Lisbona, tra quartieri caratteristici, panorami suggestivi, buon cibo e nuove esperienze da condividere.',
                    programma: [
                        'Visita del quartiere Alfama',
                        'Giornata alla scoperta di Belém',
                        'Passeggiata tra i punti panoramici della città'
                    ]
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
                    emailOrganizzatore: 'giulia.verdi@studio.unibo.it',
                    descrizione: 'Una vacanza al mare tra spiagge, escursioni e relax. L’obiettivo è esplorare alcune delle spiagge più belle della Sardegna e trascorrere una settimana in compagnia.',
                    programma: [
                        'Giornate dedicate alle spiagge',
                        'Escursione in barca',
                        'Visita dei paesi nei dintorni'
                    ]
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
                    emailOrganizzatore: 'andrea.neri@studio.unibo.it',
                    descrizione: 'Un viaggio immersi nella natura, tra trekking, panorami di montagna e momenti di relax. Ideale per chi ama stare all’aria aperta.',
                    programma: [
                        'Trekking sui sentieri panoramici',
                        'Visita dei laghi alpini',
                        'Giornata libera per esplorare i dintorni'
                    ]
                }
            ]
        };
    },

    computed: {
        viaggio() {
            const id = Number(this.$route.params.id);

            return this.viaggi.find(viaggio => viaggio.id === id);
        },

        postiDisponibili() {
            if (!this.viaggio) {
                return 0;
            }

            return this.viaggio.postiMassimi - this.viaggio.partecipanti;
        }
    },

    methods: {
        inviaRichiesta() {
            if (!this.viaggio || this.postiDisponibili <= 0) {
                return;
            }

            this.richiestaInviata = true;

            alert('Richiesta di partecipazione inviata!');
        },

        tornaEsplora() {
            this.$router.push('/esplora');
        }
    },

    template: `
        <section class="trip-detail-page">

            <button
                type="button"
                class="back-button"
                @click="tornaEsplora">
                ← Torna a Esplora
            </button>

            <div v-if="viaggio" class="trip-detail-container">

                <div class="trip-detail-main">

                    <div class="trip-detail-image-container">

                        <img
                            :src="viaggio.immagine"
                            :alt="'Foto di ' + viaggio.destinazione"
                            class="trip-detail-image"
                        >

                    </div>

                    <div class="trip-detail-heading">

                        <span class="trip-category">
                            {{ viaggio.categoria }}
                        </span>

                        <h1>
                            {{ viaggio.destinazione }}, {{ viaggio.paese }}
                        </h1>

                        <p>
                            {{ viaggio.dataPartenza }} -
                            {{ viaggio.dataRitorno }}
                        </p>

                    </div>

                    <div class="trip-description-section">

                        <h2>Il viaggio</h2>

                        <p>
                            {{ viaggio.descrizione }}
                        </p>

                    </div>

                    <div class="trip-program-section">

                        <h2>Programma indicativo</h2>

                        <ul>
                            <li
                                v-for="(attivita, index) in viaggio.programma"
                                :key="index">

                                {{ attivita }}

                            </li>
                        </ul>

                    </div>

                    <div class="trip-organizer-section">

                        <h2>Organizzato da</h2>

                        <div class="organizer-info">

                            <div class="organizer-avatar">
                                {{ viaggio.organizzatore.charAt(0) }}
                            </div>

                            <div>
                                <strong>{{ viaggio.organizzatore }}</strong>

                                <p>
                                    Studente organizzatore
                                </p>
                            </div>

                        </div>

                    </div>

                </div>

                <aside class="trip-detail-sidebar">

                    <div class="trip-booking-card">

                        <div class="booking-price">
                            <strong>{{ viaggio.prezzo }} €</strong>
                            <span>a persona</span>
                        </div>

                        <div class="booking-dates">

                            <div>
                                <span>Partenza</span>
                                <strong>{{ viaggio.dataPartenza }}</strong>
                            </div>

                            <div>
                                <span>Ritorno</span>
                                <strong>{{ viaggio.dataRitorno }}</strong>
                            </div>

                        </div>

                        <div class="booking-participants">

                            <div>
                                <span>Partecipanti</span>

                                <strong>
                                    {{ viaggio.partecipanti }}/{{ viaggio.postiMassimi }}
                                </strong>
                            </div>

                            <div>
                                <span>Posti disponibili</span>

                                <strong>
                                    {{ postiDisponibili }}
                                </strong>
                            </div>

                        </div>

                        <button
                            v-if="!richiestaInviata && postiDisponibili > 0"
                            type="button"
                            class="join-trip-button"
                            @click="inviaRichiesta">

                            Richiedi di partecipare

                        </button>

                        <div
                            v-else-if="richiestaInviata"
                            class="request-confirmation">

                            Richiesta inviata!
                            <p>
                                L'organizzatore dovrà confermare la tua partecipazione.
                            </p>

                        </div>

                        <div
                            v-else
                            class="trip-full-message">

                            Nessun posto disponibile

                        </div>

                        <p class="booking-note">
                            La richiesta non comporta una prenotazione automatica.
                        </p>

                    </div>

                </aside>

            </div>

            <div v-else class="trip-not-found">

                <h2>Viaggio non trovato</h2>

                <p>
                    Il viaggio che stai cercando non è disponibile.
                </p>

                <button
                    type="button"
                    @click="tornaEsplora">

                    Torna a Esplora

                </button>

            </div>

        </section>
    `
};
