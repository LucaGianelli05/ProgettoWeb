import { caricaViaggio, iscrivitiViaggio, esciViaggio, decidiRichiesta, dataDiOggi } from '../data.js';
import { auth } from '../auth.js';

export default {
    data() {
        return {
            viaggio: null,
            caricamento: true,
            errore: '',          // errore di caricamento della pagina
            erroreAzione: '',    // errore di iscrizione / uscita / decisione
            occupato: false,
            auth: auth
        };
    },

    // Se si passa da un viaggio all'altro la vista non viene ricreata: osserviamo l'id.
    watch: {
        '$route.params.id': {
            immediate: true,
            handler: 'carica'
        }
    },

    computed: {
        sonoOrganizzatore() {
            return this.auth.utente !== null && this.viaggio.idOrganizzatore === Number(this.auth.utente.id);
        },

        iscrizioniAperte() {
            return this.viaggio.statoViaggio === 'attivo' && this.viaggio.scadenzaIscrizioni >= dataDiOggi();
        },

        // Posso iscrivermi se non ho un'iscrizione attiva (o se ero uscito dal viaggio)
        possoIscrivermi() {
            const stato = this.viaggio.miaIscrizione;
            return this.iscrizioniAperte && this.viaggio.postiLiberi > 0 &&
                (stato === null || stato === 'annullata');
        }
    },

    methods: {
        async carica() {
            if (!this.$route.params.id) return;
            this.caricamento = true;
            this.errore = '';
            try {
                this.viaggio = await caricaViaggio(this.$route.params.id);
            } catch (e) {
                this.viaggio = null;
                this.errore = e.status === 404 ? '' : e.message;
            } finally {
                this.caricamento = false;
            }
        },

        // Esegue un'azione sul server e poi ricarica il viaggio aggiornato
        async esegui(azione) {
            this.occupato = true;
            this.erroreAzione = '';
            try {
                await azione();
                await this.carica();
            } catch (e) {
                this.erroreAzione = e.message;
            } finally {
                this.occupato = false;
            }
        },

        partecipa() {
            if (!this.auth.utente) {
                this.$router.push({ name: 'login', query: { redirect: this.$route.fullPath } });
                return;
            }
            this.esegui(() => iscrivitiViaggio(this.viaggio.id));
        },

        esci() {
            const messaggio = this.viaggio.miaIscrizione === 'in_attesa'
                ? 'Vuoi ritirare la richiesta di partecipazione?'
                : 'Vuoi davvero lasciare questo viaggio?';
            if (!confirm(messaggio)) return;
            this.esegui(() => esciViaggio(this.viaggio.id));
        },

        decidi(richiesta, azione) {
            this.esegui(() => decidiRichiesta(this.viaggio.id, richiesta.id, azione));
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

            <p v-if="caricamento" class="trip-not-found">Caricamento del viaggio...</p>

            <div v-else-if="errore" class="trip-not-found" role="alert">
                <h2>Qualcosa è andato storto</h2>
                <p>{{ errore }}</p>
            </div>

            <div v-else-if="viaggio" class="trip-detail-container">

                <div class="trip-detail-main">

                    <div v-if="viaggio.immagine" class="trip-detail-image-container">

                        <img
                            :src="viaggio.immagine"
                            :alt="'Foto di ' + viaggio.destinazione"
                            class="trip-detail-image"
                            @error="viaggio.immagine = ''"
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
                            · {{ viaggio.durata }}
                        </p>

                    </div>

                    <div class="trip-description-section">

                        <h2>{{ viaggio.titolo }}</h2>

                        <p>
                            {{ viaggio.descrizione }}
                        </p>

                        <p>
                            <strong>Mezzo:</strong> {{ viaggio.mezzo }} ·
                            <strong>Alloggio:</strong> {{ viaggio.alloggio }}
                        </p>

                    </div>

                    <div v-if="viaggio.programma.length > 0" class="trip-program-section">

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

                    <div class="trip-organizer-section">

                        <h2>Chi parte ({{ viaggio.partecipantiLista.length }})</h2>

                        <div
                            v-for="persona in viaggio.partecipantiLista"
                            :key="persona.id"
                            class="organizer-info">

                            <div class="organizer-avatar">
                                {{ persona.nome.charAt(0) }}
                            </div>

                            <div>
                                <strong>{{ persona.nome }} {{ persona.cognome }}</strong>
                                <p>{{ persona.corso }}</p>
                            </div>

                        </div>

                    </div>

                    <!-- RICHIESTE IN ATTESA: visibili solo all'organizzatore -->

                    <div v-if="sonoOrganizzatore && viaggio.tipoIscrizione === 'approvazione'" class="trip-organizer-section">

                        <h2>Richieste in attesa ({{ viaggio.richieste.length }})</h2>

                        <p v-if="viaggio.richieste.length === 0">
                            Nessuna richiesta da valutare.
                        </p>

                        <div
                            v-for="richiesta in viaggio.richieste"
                            :key="richiesta.id"
                            class="organizer-info">

                            <div class="organizer-avatar">
                                {{ richiesta.nome.charAt(0) }}
                            </div>

                            <div>
                                <strong>{{ richiesta.nome }} {{ richiesta.cognome }}</strong>
                                <p>{{ richiesta.corso }}</p>
                            </div>

                            <div class="request-actions">

                                <button
                                    type="button"
                                    class="request-accept"
                                    :disabled="occupato"
                                    @click="decidi(richiesta, 'accetta')">
                                    Accetta
                                </button>

                                <button
                                    type="button"
                                    class="request-reject"
                                    :disabled="occupato"
                                    @click="decidi(richiesta, 'rifiuta')">
                                    Rifiuta
                                </button>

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
                                    {{ viaggio.postiLiberi }}
                                </strong>
                            </div>

                        </div>

                        <!-- AZIONI: dipendono dallo stato dell'iscrizione restituito dal server -->

                        <div v-if="viaggio.statoViaggio === 'annullato'" class="trip-full-message">
                            Viaggio annullato
                            <p v-if="viaggio.motivoAnnullamento">{{ viaggio.motivoAnnullamento }}</p>
                        </div>

                        <div v-else-if="sonoOrganizzatore" class="request-confirmation">
                            Sei l'organizzatore di questo viaggio.
                        </div>

                        <template v-else-if="viaggio.miaIscrizione === 'confermata'">
                            <div class="request-confirmation">
                                Partecipi a questo viaggio!
                            </div>
                            <button
                                type="button"
                                class="leave-trip-button"
                                :disabled="occupato"
                                @click="esci">
                                Lascia il viaggio
                            </button>
                        </template>

                        <template v-else-if="viaggio.miaIscrizione === 'in_attesa'">
                            <div class="request-confirmation">
                                Richiesta inviata!
                                <p>L'organizzatore dovrà confermare la tua partecipazione.</p>
                            </div>
                            <button
                                type="button"
                                class="leave-trip-button"
                                :disabled="occupato"
                                @click="esci">
                                Ritira la richiesta
                            </button>
                        </template>

                        <div v-else-if="viaggio.miaIscrizione === 'rifiutata'" class="trip-full-message">
                            La tua richiesta non è stata accolta.
                        </div>

                        <div v-else-if="viaggio.miaIscrizione === 'rimossa'" class="trip-full-message">
                            Sei stato rimosso da questo viaggio.
                        </div>

                        <button
                            v-else-if="possoIscrivermi"
                            type="button"
                            class="join-trip-button"
                            :disabled="occupato"
                            @click="partecipa">

                            {{ !auth.utente
                                ? 'Accedi per partecipare'
                                : (viaggio.tipoIscrizione === 'libera' ? 'Partecipa' : 'Richiedi di partecipare') }}

                        </button>

                        <div
                            v-else
                            class="trip-full-message">

                            {{ iscrizioniAperte ? 'Nessun posto disponibile' : 'Iscrizioni chiuse' }}

                        </div>

                        <p v-if="erroreAzione" class="trip-full-message" role="alert">
                            {{ erroreAzione }}
                        </p>

                        <p class="booking-note">
                            {{ viaggio.tipoIscrizione === 'libera'
                                ? 'Iscrizione libera: il posto è confermato subito.'
                                : 'La richiesta non comporta una prenotazione automatica.' }}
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
