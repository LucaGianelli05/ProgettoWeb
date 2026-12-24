import { caricaUtentiAdmin, aggiornaStatoUtenteAdmin } from '../data.js';

export default {
    data() {
        return {
            utenti: [],
            ricerca: '',
            ruolo: '',
            caricamento: true,
            occupato: false,
            errore: '',
            messaggio: '',
            utenteDaBloccare: null,
            mostraConfermaBlocco: false
        };
    },

    computed: {
        utentiAttivi() {
            return this.utenti.filter(utente => utente.stato === 'attivo').length;
        },

        utentiBloccati() {
            return this.utenti.filter(utente => utente.stato === 'bloccato').length;
        }
    },

    watch: {
        mostraConfermaBlocco(aperta) {
            if (aperta) {
                this.$nextTick(() => {
                    this.$refs.dialogConfermaBlocco?.showModal();
                });
            } else if (this.$refs.dialogConfermaBlocco?.open) {
                this.$refs.dialogConfermaBlocco.close();
            }
        }
    },

    mounted() {
        this.caricaUtenti();
    },

    methods: {
        // Carica gli utenti dal database, con la ricerca e il ruolo scelti
        async caricaUtenti() {
            this.caricamento = true;
            this.errore = '';
            this.messaggio = '';

            try {
                this.utenti = await caricaUtentiAdmin(this.ricerca, this.ruolo);
            } catch (errore) {
                this.errore = errore.message;
            } finally {
                this.caricamento = false;
            }
        },

        // Apre il popup di conferma per bloccare un account
        apriConfermaBlocco(utente) {
            this.utenteDaBloccare = utente;
            this.mostraConfermaBlocco = true;
        },

        // Blocca o riattiva un account
        async cambiaStato(utente) {
            // Se l'utente è attivo, apriamo il popup personalizzato
            if (utente.stato === 'attivo') {
                this.apriConfermaBlocco(utente);
                return;
            }

            // Se è bloccato, lo riattiviamo direttamente
            await this.aggiornaStato(utente, 'attivo');
        },

        // Esegue l'aggiornamento dello stato
        async aggiornaStato(utente, nuovoStato) {
            this.occupato = true;
            this.errore = '';
            this.messaggio = '';

            try {
                await aggiornaStatoUtenteAdmin(utente.id, nuovoStato);

                utente.stato = nuovoStato;
                this.messaggio = nuovoStato === 'bloccato'
                    ? 'Account bloccato correttamente.'
                    : 'Account riattivato correttamente.';

                this.mostraConfermaBlocco = false;
                this.utenteDaBloccare = null;

            } catch (errore) {
                this.errore = errore.message;
            } finally {
                this.occupato = false;
            }
        },

        // Conferma il blocco dell'account
        async confermaBlocco() {
            if (!this.utenteDaBloccare) {
                return;
            }

            await this.aggiornaStato(this.utenteDaBloccare, 'bloccato');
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
            <div class="utenti-statistiche">

                <div class="utenti-stat-card">
                    <div class="utenti-stat-icon" aria-hidden="true">♙</div>
                    <div>
                        <span>Utenti totali</span>
                        <strong>{{ utenti.length }}</strong>
                    </div>
                </div>

                <div class="utenti-stat-card">
                    <div class="utenti-stat-icon attivi" aria-hidden="true">✓</div>
                    <div>
                        <span>Account attivi</span>
                        <strong>{{ utentiAttivi }}</strong>
                    </div>
                </div>

                <div class="utenti-stat-card">
                    <div class="utenti-stat-icon bloccati" aria-hidden="true">×</div>
                    <div>
                        <span>Account bloccati</span>
                        <strong>{{ utentiBloccati }}</strong>
                    </div>
                </div>

            </div>

            <!-- Ricerca e filtri -->
            <div class="utenti-filtri">

                <form class="utenti-ricerca" @submit.prevent="caricaUtenti">
                    <label for="cerca-utenti" class="testo-nascosto">Cerca utenti</label>
                    <input
                        id="cerca-utenti"
                        type="text"
                        autocomplete="off"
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
                        autocomplete="off"
                        v-model="ruolo"
                        @change="caricaUtenti"
                    >
                        <option value="">Tutti i ruoli</option>
                        <option value="studente">Studenti</option>
                        <option value="admin">Amministratori</option>
                    </select>
                </div>

            </div>

            <!-- Messaggi -->
            <div v-if="errore" class="utenti-messaggio errore" role="alert">
                {{ errore }}
            </div>

            <div v-if="messaggio" class="utenti-messaggio successo" role="status">
                {{ messaggio }}
            </div>

            <!-- Tabella -->
            <section class="utenti-tabella-container">

                <div class="utenti-tabella-header">
                    <div>
                        <h2>Utenti registrati</h2>
                        <span>
                            {{ utenti.length }}
                            {{ utenti.length === 1 ? 'utente' : 'utenti' }}
                        </span>
                    </div>
                </div>

                <div v-if="caricamento" class="utenti-loading" role="status">
                    Caricamento utenti...
                </div>

                <div v-else-if="utenti.length === 0" class="utenti-vuoto">
                    <h3>Nessun utente trovato</h3>
                    <p>Prova a modificare i criteri di ricerca.</p>
                </div>

                <div v-else class="utenti-tabella-scroll">
                    <table class="utenti-tabella">

                        <thead>
                            <tr>
                                <th scope="col">Utente</th>
                                <th scope="col">Email</th>
                                <th scope="col">Corso di studi</th>
                                <th scope="col">Anno</th>
                                <th scope="col">Ruolo</th>
                                <th scope="col">Stato</th>
                                <th scope="col">Azioni</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr v-for="utente in utenti" :key="utente.id">

                                <td>
                                    <div class="utente-identita">
                                        <div class="utente-avatar" aria-hidden="true">
                                            {{ utente.nome.charAt(0) }}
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
                                        {{ utente.ruolo === 'admin' ? 'Amministratore' : 'Studente' }}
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
                                        type="button"
                                        class="utente-azione"
                                        :class="utente.stato === 'attivo' ? 'azione-blocca' : 'azione-attiva'"
                                        :aria-label="(utente.stato === 'attivo' ? 'Blocca ' : 'Attiva ') + utente.nome + ' ' + utente.cognome"
                                        :disabled="occupato"
                                        @click="cambiaStato(utente)"
                                    >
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

            <!-- POPUP CONFERMA BLOCCO UTENTE -->
            <dialog
                ref="dialogConfermaBlocco"
                class="admin-danger-dialog"
                aria-labelledby="titoloConfermaBlocco"
                @cancel.prevent="mostraConfermaBlocco = false"
            >
                <div class="admin-danger-dialog-content">

                    <div class="admin-danger-icon" aria-hidden="true">
                        !
                    </div>

                    <h2 id="titoloConfermaBlocco">
                        Bloccare l'account?
                    </h2>

                    <p>
                        Sei sicuro di voler bloccare l'account di
                        <strong v-if="utenteDaBloccare">
                            {{ utenteDaBloccare.nome }} {{ utenteDaBloccare.cognome }}
                        </strong>?
                    </p>

                    <div class="admin-danger-dialog-actions">

                        <button
                            type="button"
                            class="admin-danger-cancel"
                            :disabled="occupato"
                            @click="mostraConfermaBlocco = false"
                        >
                            Torna indietro
                        </button>

                        <button
                            type="button"
                            class="admin-danger-confirm"
                            :disabled="occupato"
                            @click="confermaBlocco"
                        >
                            Conferma blocco
                        </button>

                    </div>

                </div>
            </dialog>
        </section>
    `
};
