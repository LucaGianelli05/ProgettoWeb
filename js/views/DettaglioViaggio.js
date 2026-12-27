import { caricaViaggio, iscrivitiViaggio, esciViaggio, decidiRichiesta, annullaViaggio, dataDiOggi, formattaData } from '../data.js';
import { auth } from '../auth.js';

export default {
    data() {
        return {
            viaggio: null,
            caricamento: true,
            errore: '',          // errore di caricamento della pagina
            erroreAzione: '',    // errore di iscrizione / uscita / decisione
            occupato: false,
            auth: auth,
            mostraAnnulla: false,   // form per annullare il viaggio (solo organizzatore)
            motivo: '',
            mostraConfermaPartecipazione: false,
            mostraConfermaUscita: false,
            mostraConfermaAnnullamento: false
        };
    },

    // Se si passa da un viaggio all'altro la vista non viene ricreata: osserviamo l'id.
    watch: {
        '$route.params.id': {
            immediate: true,
            handler: 'carica'
        },

        'mostraConfermaPartecipazione'(aperta) {
            if (aperta) {
                this.$nextTick(() => {
                    this.$refs.dialogConfermaPartecipazione?.showModal();
                    this.$refs.pulsanteAnnullaPartecipazione?.focus();
                });
            } else if (this.$refs.dialogConfermaPartecipazione?.open) {
                this.$refs.dialogConfermaPartecipazione.close();
            }
        },

        'mostraConfermaUscita'(aperta) {
            if (aperta) {
                this.$nextTick(() => {
                    this.$refs.dialogConfermaUscita?.showModal();
                });
            } else if (this.$refs.dialogConfermaUscita?.open) {
                this.$refs.dialogConfermaUscita.close();
            }
        },

        'mostraConfermaAnnullamento'(aperta) {
            if (aperta) {
                this.$nextTick(() => {
                    this.$refs.dialogConfermaAnnullamento?.showModal();
                });
            } else if (this.$refs.dialogConfermaAnnullamento?.open) {
                this.$refs.dialogConfermaAnnullamento.close();
            }
        }
    },

    computed: {
        sonoOrganizzatore() {
            return this.auth.utente !== null && this.viaggio.idOrganizzatore === Number(this.auth.utente.id);
        },

        sonoAdmin() {
            return this.auth.utente !== null && this.auth.utente.ruolo === 'admin';
        },

        // Si puo' annullare solo un viaggio attivo e non ancora partito
        possoAnnullare() {
            return this.viaggio.statoViaggio === 'attivo' && this.viaggio.dataInizio > dataDiOggi();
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

        // Apre la conferma prima di iscriversi al viaggio
        partecipa() {
            if (!this.auth.utente) {
                this.$router.push({
                    name: 'login',
                    query: { redirect: this.$route.fullPath }
                });
                return;
            }

            this.mostraConfermaPartecipazione = true;
        },

        // Chiude il popup senza effettuare l'iscrizione
        chiudiConfermaPartecipazione() {
            this.mostraConfermaPartecipazione = false;
        },

        // Esegue l'iscrizione solo dopo la conferma
        async confermaPartecipazione() {
            this.mostraConfermaPartecipazione = false;
            this.occupato = true;
            this.erroreAzione = '';

            try {
                await iscrivitiViaggio(this.viaggio.id);
                this.viaggio = await caricaViaggio(this.viaggio.id);
            } catch (e) {
                this.erroreAzione = e.message;
            } finally {
                this.occupato = false;
            }
        },

        // Apre il popup prima di lasciare il viaggio
        esci() {
            this.mostraConfermaUscita = true;
        },

        // Lascia effettivamente il viaggio dopo la conferma
        async confermaUscita() {
            this.mostraConfermaUscita = false;
            this.occupato = true;
            this.erroreAzione = '';

            try {
                await esciViaggio(this.viaggio.id);
                this.viaggio = await caricaViaggio(this.viaggio.id);
            } catch (e) {
                this.erroreAzione = e.message;
            } finally {
                this.occupato = false;
            }
        },

        // L'organizzatore accetta o rifiuta una richiesta
        async decidi(richiesta, azione) {
            this.occupato = true;
            this.erroreAzione = '';
            try {
                await decidiRichiesta(this.viaggio.id, richiesta.id, azione);
                this.viaggio = await caricaViaggio(this.viaggio.id);
            } catch (e) {
                this.erroreAzione = e.message;
            } finally {
                this.occupato = false;
            }
        },

        // Apre il popup finale dopo aver inserito il motivo
        apriConfermaAnnullamento() {
            if (!this.motivo.trim()) {
                this.erroreAzione = "Scrivi il motivo dell'annullamento.";
                return;
            }

            this.erroreAzione = '';
            this.mostraConfermaAnnullamento = true;
        },

        // Annulla effettivamente il viaggio dopo la conferma
        async annulla() {
            this.mostraConfermaAnnullamento = false;
            this.occupato = true;
            this.erroreAzione = '';

            try {
                await annullaViaggio(this.viaggio.id, this.motivo.trim());
                this.mostraAnnulla = false;
                this.motivo = '';
                this.viaggio = await caricaViaggio(this.viaggio.id);
            } catch (e) {
                this.erroreAzione = e.message;
            } finally {
                this.occupato = false;
            }
        },

        formattaData(data) {
            return formattaData(data);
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
                <span aria-hidden="true">←</span> Torna a Esplora
            </button>

            <p v-if="caricamento" class="trip-not-found" role="status">Caricamento del viaggio...</p>

            <div v-else-if="errore" class="trip-not-found" role="alert">
                <h1>Qualcosa è andato storto</h1>
                <p>{{ errore }}</p>
            </div>

            <div v-else-if="viaggio" class="trip-detail-container">

                <div class="trip-detail-main">

                    <!-- FOTO CON TITOLO (senza foto: fascia colorata) -->
                    <div class="trip-hero">

                        <img
                            v-if="viaggio.immagine"
                            :src="viaggio.immagine"
                            :alt="'Foto di ' + viaggio.destinazione"
                            class="trip-detail-image"
                            @error="viaggio.immagine = ''"
                        >

                        <div class="trip-detail-heading">

                            <span class="trip-category">
                                {{ viaggio.categoria }}
                            </span>

                            <h1>
                                {{ viaggio.destinazione }}, {{ viaggio.paese }}
                            </h1>

                            <p>
                                {{ viaggio.dataPartenza }} - {{ viaggio.dataRitorno }}
                            </p>

                        </div>

                    </div>

                    <div class="trip-description-section">

                        <h2>{{ viaggio.titolo }}</h2>

                        <p>
                            {{ viaggio.descrizione }}
                        </p>

                        <ul class="trip-facts" role="list">
                            <li>
                                <svg role="presentation" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7V12L15 14"/></svg>
                                <span>Durata</span>
                                <strong>{{ viaggio.durata }}</strong>
                            </li>
                            <li>
                                <svg role="presentation" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12L21 4L14 21L11 13Z"/></svg>
                                <span>Mezzo</span>
                                <strong>{{ viaggio.mezzo }}</strong>
                            </li>
                            <li>
                                <svg role="presentation" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11L12 4L21 11M5 10V20H19V10"/></svg>
                                <span>Alloggio</span>
                                <strong>{{ viaggio.alloggio }}</strong>
                            </li>
                            <li>
                                <svg role="presentation" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><path d="M3 20C3 16 6 14 9 14S15 16 15 20M16 5A3 3 0 0 1 16 11M18 14C20 15 21 17 21 20"/></svg>
                                <span>Minimo partecipanti</span>
                                <strong>{{ viaggio.minPartecipanti }}</strong>
                            </li>
                            <li>
                                <svg role="presentation" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3V7M16 3V7M3 10H21"/></svg>
                                <span>Iscrizioni entro il</span>
                                <strong>{{ formattaData(viaggio.scadenzaIscrizioni) }}</strong>
                            </li>
                        </ul>

                        <p class="trip-min-note">
                            Se alla chiusura delle iscrizioni non si raggiunge il minimo, il viaggio viene annullato.
                        </p>

                    </div>

                    <div v-if="viaggio.programma.length > 0" class="trip-program-section">

                        <h2>Programma indicativo</h2>

                        <ol class="trip-timeline" role="list">
                            <li
                                v-for="(attivita, index) in viaggio.programma"
                                :key="index">

                                {{ attivita }}

                            </li>
                        </ol>

                    </div>

                    <div class="trip-organizer-section">

                        <h2>Organizzato da</h2>

                        <div class="organizer-info">

                            <div class="organizer-avatar" aria-hidden="true">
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

                            <div class="organizer-avatar" aria-hidden="true">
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

                            <div class="organizer-avatar" aria-hidden="true">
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
                                    :aria-label="'Accetta ' + richiesta.nome + ' ' + richiesta.cognome"
                                    :disabled="occupato"
                                    @click="decidi(richiesta, 'accetta')">
                                    Accetta
                                </button>

                                <button
                                    type="button"
                                    class="request-reject"
                                    :aria-label="'Rifiuta ' + richiesta.nome + ' ' + richiesta.cognome"
                                    :disabled="occupato"
                                    @click="decidi(richiesta, 'rifiuta')">
                                    Rifiuta
                                </button>

                            </div>

                        </div>

                    </div>

                </div>

                <div class="trip-detail-sidebar">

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

                        <template v-else-if="sonoOrganizzatore">
                            <div class="request-confirmation">
                                Sei l'organizzatore di questo viaggio.
                            </div>

                            <button
                                v-if="!mostraAnnulla && possoAnnullare"
                                type="button"
                                class="leave-trip-button"
                                @click="mostraAnnulla = true">
                                Annulla viaggio
                            </button>

                            <div v-else-if="mostraAnnulla" class="cancel-trip-form">
                                <label for="motivo-annullamento">Motivo dell'annullamento</label>
                                <textarea
                                    id="motivo-annullamento"
                                    autocomplete="off"
                                    v-model="motivo"
                                    rows="3"
                                    maxlength="200"
                                    placeholder="Es. non riesco più a partire in quelle date"
                                ></textarea>
                                <p>I partecipanti riceveranno una notifica.</p>
                                <div class="cancel-trip-actions">
                                    <button type="button" class="request-reject" :disabled="occupato" @click="mostraAnnulla = false">
                                        Indietro
                                    </button>
                                    <button type="button" class="request-accept cancel-trip-confirm" :disabled="occupato" @click="apriConfermaAnnullamento">
                                        Conferma annullamento
                                    </button>
                                </div>
                            </div>
                        </template>

                        <template v-else-if="viaggio.miaIscrizione === 'confermata'">
                            <div class="request-confirmation" role="status">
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
                            <div class="request-confirmation" role="status">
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

                        <div v-else-if="sonoAdmin" class="trip-full-message">
                            Gli amministratori non partecipano ai viaggi.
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

                    <!-- POPUP CONFERMA PARTECIPAZIONE -->
                    <dialog
                        ref="dialogConfermaPartecipazione"
                        class="join-confirmation-dialog"
                        aria-labelledby="join-dialog-title"
                        @cancel.prevent="chiudiConfermaPartecipazione">

                        <div class="join-dialog-content">

                            <h2 id="join-dialog-title">
                                Confermi la partecipazione?
                            </h2>

                            <p v-if="viaggio.tipoIscrizione === 'libera'">
                                Vuoi davvero partecipare a questo viaggio?
                                Il tuo posto verrà confermato subito.
                            </p>

                            <p v-else>
                                Vuoi inviare la richiesta di partecipazione?
                                L'organizzatore dovrà approvarla.
                            </p>

                            <div class="join-dialog-actions">

                                <button
                                    ref="pulsanteAnnullaPartecipazione"
                                    type="button"
                                    class="join-dialog-cancel"
                                    @click="chiudiConfermaPartecipazione">
                                    Annulla
                                </button>

                                <button
                                    type="button"
                                    class="join-dialog-confirm"
                                    :disabled="occupato"
                                    @click="confermaPartecipazione">
                                    Conferma
                                </button>

                            </div>

                        </div>
                    </dialog>

                    <!-- POPUP CONFERMA USCITA DAL VIAGGIO -->
                    <dialog
                        ref="dialogConfermaUscita"
                        class="join-confirmation-dialog danger-confirmation-dialog"
                        aria-labelledby="leave-dialog-title"
                        @cancel.prevent="mostraConfermaUscita = false">

                        <div class="join-dialog-content">

                            <h2 id="leave-dialog-title">
                                Vuoi abbandonare il viaggio?
                            </h2>

                            <p>
                                Sei sicuro di voler abbandonare questo viaggio?
                            </p>

                            <div class="join-dialog-actions">

                                <button
                                    type="button"
                                    class="join-dialog-cancel"
                                    @click="mostraConfermaUscita = false">
                                    Torna indietro
                                </button>

                                <button
                                    type="button"
                                    class="danger-dialog-confirm"
                                    :disabled="occupato"
                                    @click="confermaUscita">
                                    Sì, abbandona
                                </button>

                            </div>

                        </div>
                    </dialog>


                    <!-- POPUP CONFERMA ANNULLAMENTO VIAGGIO -->
                    <dialog
                        ref="dialogConfermaAnnullamento"
                        class="join-confirmation-dialog danger-confirmation-dialog"
                        aria-labelledby="cancel-dialog-title"
                        @cancel.prevent="mostraConfermaAnnullamento = false">

                        <div class="join-dialog-content">

                            <h2 id="cancel-dialog-title">
                                Annullare il viaggio?
                            </h2>

                            <p>
                                Sei sicuro di voler annullare il viaggio?
                                Tutti i partecipanti riceveranno una notifica.
                            </p>

                            <div class="join-dialog-actions">

                                <button
                                    type="button"
                                    class="join-dialog-cancel"
                                    @click="mostraConfermaAnnullamento = false">
                                    Torna indietro
                                </button>

                                <button
                                    type="button"
                                    class="danger-dialog-confirm"
                                    :disabled="occupato"
                                    @click="annulla">
                                    Sì, annulla il viaggio
                                </button>

                            </div>

                        </div>
                    </dialog>

                </div>

            </div>

            <div v-else class="trip-not-found">

                <h1>Viaggio non trovato</h1>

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