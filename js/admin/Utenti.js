import {
    caricaUtentiAdmin,
    aggiornaStatoUtenteAdmin
} from '../data.js';

export default {
    data() {
        return {
            utenti: [],

            ricerca: '',
            ruolo: '',

            caricamento: true,
            errore: null,
            messaggio: null,

            aggiornamentoId: null,

            // Utente per cui è richiesta la conferma
            utenteSelezionato: null
        };
    },

    computed: {
        totaleUtenti() {
            return this.utenti.length;
        },

        utentiAttivi() {
            return this.utenti.filter(
                utente => utente.stato === 'attivo'
            ).length;
        },

        utentiBloccati() {
            return this.utenti.filter(
                utente => utente.stato === 'bloccato'
            ).length;
        }
    },

    mounted() {
        this.caricaUtenti();
    },

    methods: {
        // Recupera gli utenti dal database
        async caricaUtenti() {
            this.caricamento = true;
            this.errore = null;
            this.messaggio = null;

            try {
                this.utenti = await caricaUtentiAdmin(
                    this.ricerca.trim(),
                    this.ruolo
                );
            } catch (errore) {
                this.errore = errore.message ||
                    'Impossibile caricare gli utenti.';
            } finally {
                this.caricamento = false;
            }
        },

        // Avvia la ricerca
        cercaUtenti() {
            this.caricaUtenti();
        },

        // Applica il filtro per ruolo
        cambiaRuolo() {
            this.caricaUtenti();
        },

        // Mostra la richiesta di conferma
        chiediConferma(utente) {
            this.utenteSelezionato = utente;
        },

        // Annulla la richiesta
        annullaModifica() {
            this.utenteSelezionato = null;
        },

        // Modifica lo stato dell'account
        async cambiaStato() {
            if (!this.utenteSelezionato) return;

            const utente = this.utenteSelezionato;

            const nuovoStato = utente.stato === 'attivo'
                ? 'bloccato'
                : 'attivo';

            this.aggiornamentoId = utente.id;
            this.errore = null;
            this.messaggio = null;

            try {
                const risposta = await aggiornaStatoUtenteAdmin(
                    utente.id,
                    nuovoStato
                );

                // Aggiorna lo stato nella tabella senza ricaricarla
                utente.stato = nuovoStato;

                this.messaggio = risposta?.messaggio ||
                    'Stato dell’account aggiornato correttamente.';

                this.utenteSelezionato = null;

            } catch (errore) {
                this.errore = errore.message ||
                    'Errore durante la modifica dell’account.';
            } finally {
                this.aggiornamentoId = null;
            }
        },

        // Restituisce il nome del ruolo
        nomeRuolo(ruolo) {
            return ruolo === 'admin'
                ? 'Amministratore'
                : 'Studente';
        }
    },

    template: `
        <section class="admin-utenti">

            <section class="utenti-header">
                <div>
                    <span class="utenti-eyebrow">AMMINISTRAZIONE</span>
                    <h1>Gestione utenti</h1>
                    <p>
                        Visualizza e gestisci gli account registrati
                        sulla piattaforma.
                    </p>
                </div>
            </section>

            <!-- Riepilogo -->
            <section class="utenti-statistiche">

                <article class="utenti-stat-card">
                    <div class="utenti-stat-icon">
                        <i class="fa-solid fa-users"></i>
                    </div>
                    <div>
                        <span>Utenti totali</span>
                        <strong>{{ totaleUtenti }}</strong>
                    </div>
                </article>

                <article class="utenti-stat-card">
                    <div class="utenti-stat-icon attivi">
                        <i class="fa-solid fa-user-check"></i>
                    </div>
                    <div>
                        <span>Account attivi</span>
                        <strong>{{ utentiAttivi }}</strong>
                    </div>
                </article>

                <article class="utenti-stat-card">
                    <div class="utenti-stat-icon bloccati">
                        <i class="fa-solid fa-user-lock"></i>
                    </div>
                    <div>
                        <span>Account bloccati</span>
                        <strong>{{ utentiBloccati }}</strong>
                    </div>
                </article>

            </section>

            <!-- Ricerca e filtri -->
            <section class="utenti-filtri">

                <form class="utenti-ricerca" @submit.prevent="cercaUtenti">
                    <i class="fa-solid fa-magnifying-glass"></i>

                    <input
                        type="text"
                        v-model="ricerca"
                        placeholder="Cerca per nome, cognome o email..."
                    >

                    <button type="submit">
                        Cerca
                    </button>
                </form>

                <div class="utenti-filtro-ruolo">
                    <label for="filtro-ruolo">Ruolo</label>

                    <select
                        id="filtro-ruolo"
                        v-model="ruolo"
                        @change="cambiaRuolo"
                    >
                        <option value="">Tutti i ruoli</option>
                        <option value="studente">Studenti</option>
                        <option value="admin">Amministratori</option>
                    </select>
                </div>

            </section>

            <!-- Messaggi -->
            <div v-if="errore" class="utenti-messaggio errore">
                <i class="fa-solid fa-circle-exclamation"></i>
                {{ errore }}
            </div>

            <div v-if="messaggio" class="utenti-messaggio successo">
                <i class="fa-solid fa-circle-check"></i>
                {{ messaggio }}
            </div>

            <!-- Tabella -->
            <section class="utenti-tabella-container">

                <div class="utenti-tabella-header">
                    <div>
                        <h2>Utenti registrati</h2>
                        <span>
                            {{ totaleUtenti }}
                            {{ totaleUtenti === 1 ? 'utente' : 'utenti' }}
                        </span>
                    </div>
                </div>

                <div v-if="caricamento" class="utenti-loading">
                    <i class="fa-solid fa-spinner fa-spin"></i>
                    Caricamento utenti...
                </div>

                <div v-else-if="utenti.length === 0" class="utenti-vuoto">
                    <i class="fa-solid fa-users"></i>
                    <h3>Nessun utente trovato</h3>
                    <p>Prova a modificare i criteri di ricerca.</p>
                </div>

                <div v-else class="utenti-tabella-scroll">
                    <table class="utenti-tabella">

                        <thead>
                            <tr>
                                <th>Utente</th>
                                <th>Email</th>
                                <th>Corso di studi</th>
                                <th>Anno</th>
                                <th>Ruolo</th>
                                <th>Stato</th>
                                <th>Azioni</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr v-for="utente in utenti" :key="utente.id">

                                <td>
                                    <div class="utente-identita">
                                        <div class="utente-avatar">
                                            {{ (utente.nome || '?').charAt(0).toUpperCase() }}
                                        </div>

                                        <strong>
                                            {{ utente.nome }} {{ utente.cognome }}
                                        </strong>
                                    </div>
                                </td>

                                <td>{{ utente.email }}</td>

                                <td>{{ utente.corso || '—' }}</td>

                                <td>{{ utente.anno || '—' }}</td>

                                <td>
                                    <span
                                        class="utente-ruolo"
                                        :class="utente.ruolo"
                                    >
                                        {{ nomeRuolo(utente.ruolo) }}
                                    </span>
                                </td>

                                <td>
                                    <span
                                        class="utente-stato"
                                        :class="utente.stato"
                                    >
                                        <span class="stato-punto"></span>
                                        {{ utente.stato === 'attivo' ? 'Attivo' : 'Bloccato' }}
                                    </span>
                                </td>

                                <td>
                                    <button
                                        v-if="utente.ruolo !== 'admin'"
                                        class="utente-azione"
                                        :class="utente.stato === 'attivo' ? 'azione-blocca' : 'azione-attiva'"
                                        :disabled="aggiornamentoId === utente.id"
                                        @click="chiediConferma(utente)"
                                    >
                                        <i
                                            :class="utente.stato === 'attivo'
                                                ? 'fa-solid fa-lock'
                                                : 'fa-solid fa-lock-open'"
                                        ></i>

                                        {{ utente.stato === 'attivo' ? 'Blocca' : 'Attiva' }}
                                    </button>

                                    <span v-else class="utente-non-modificabile">
                                        Non modificabile
                                    </span>
                                </td>

                            </tr>
                        </tbody>

                    </table>
                </div>

            </section>

            <!-- Finestra di conferma -->
            <div
                v-if="utenteSelezionato"
                class="utenti-modal-overlay"
                @click.self="annullaModifica"
            >
                <div class="utenti-modal">

                    <div class="utenti-modal-icon">
                        <i class="fa-solid fa-user-shield"></i>
                    </div>

                    <h2>
                        {{ utenteSelezionato.stato === 'attivo'
                            ? 'Bloccare l’account?'
                            : 'Riattivare l’account?' }}
                    </h2>

                    <p>
                        Stai per
                        {{ utenteSelezionato.stato === 'attivo'
                            ? 'bloccare'
                            : 'riattivare' }}
                        l’account di
                        <strong>
                            {{ utenteSelezionato.nome }}
                            {{ utenteSelezionato.cognome }}
                        </strong>.
                    </p>

                    <div class="utenti-modal-azioni">
                        <button
                            class="modal-annulla"
                            @click="annullaModifica"
                        >
                            Annulla
                        </button>

                        <button
                            class="modal-conferma"
                            :disabled="aggiornamentoId !== null"
                            @click="cambiaStato"
                        >
                            {{ aggiornamentoId !== null
                                ? 'Attendere...'
                                : 'Conferma' }}
                        </button>
                    </div>

                </div>
            </div>

        </section>
    `
};
