import {
    caricaViaggiAdmin,
    caricaCategorie,
    caricaViaggio,
    annullaViaggio,
    rimuoviPartecipanteAdmin
} from '../data.js';

export default {
    data() {
        return {
            viaggi: [],
            statistiche: {
                totale: 0,
                attivi: 0,
                annullati: 0
            },

            ricerca: '',
            statoFiltro: '',
            categoriaFiltro: '',

            categorie: [],

            // viaggio di cui stiamo guardando i partecipanti (null = nessuno)
            viaggioAperto: null,
            partecipanti: [],
            idOrganizzatore: null,

            caricamento: false,
            occupato: false,
            errore: '',
            messaggio: ''
        };
    },

    computed: {
        numeroRisultati() {
            return this.viaggi.length;
        }
    },

    methods: {
        // Carica i viaggi e le statistiche dal backend
        async caricaViaggi() {
            this.caricamento = true;
            this.errore = '';

            try {
                const dati = await caricaViaggiAdmin(
                    this.ricerca,
                    this.statoFiltro,
                    this.categoriaFiltro
                );

                this.viaggi = dati.viaggi || [];
                this.statistiche = dati.statistiche || this.statistiche;

            } catch (errore) {
                this.errore = errore.message || 'Impossibile caricare i viaggi.';
            } finally {
                this.caricamento = false;
            }
        },

        // Carica le categorie disponibili
        async caricaCategorie() {
            try {
                this.categorie = await caricaCategorie();
            } catch (errore) {
                console.error('Errore caricamento categorie:', errore);
            }
        },

        // Applica i filtri
        applicaFiltri() {
            this.messaggio = '';
            this.caricaViaggi();
        },

        // Pulisce tutti i filtri
        resetFiltri() {
            this.ricerca = '';
            this.statoFiltro = '';
            this.categoriaFiltro = '';
            this.applicaFiltri();
        },

        // Annulla un viaggio: serve un motivo, gli iscritti ricevono una notifica
        async annulla(viaggio) {
            let motivo = window.prompt(
                'Motivo dell\'annullamento di "' + viaggio.titolo + '":'
            );

            if (motivo === null) {
                return;   // l'admin ha premuto Annulla
            }

            motivo = motivo.trim();
            this.messaggio = '';

            if (!motivo) {
                this.errore = 'Devi inserire un motivo per annullare il viaggio.';
                return;
            }
            if (motivo.length > 200) {
                this.errore = 'Il motivo non può superare 200 caratteri.';
                return;
            }

            this.occupato = true;
            this.errore = '';
            try {
                await annullaViaggio(viaggio.id, motivo);
                this.messaggio = 'Viaggio annullato. I partecipanti hanno ricevuto una notifica.';
                await this.caricaViaggi();
            } catch (errore) {
                this.errore = errore.message || 'Non è stato possibile annullare il viaggio.';
            } finally {
                this.occupato = false;
            }
        },

        // Mostra / nasconde l'elenco dei partecipanti di un viaggio
        async apriPartecipanti(viaggio) {
            if (this.viaggioAperto === viaggio.id) {
                this.viaggioAperto = null;
                return;
            }

            this.errore = '';
            try {
                const dettaglio = await caricaViaggio(viaggio.id);
                this.partecipanti = dettaglio.partecipantiLista;
                this.idOrganizzatore = dettaglio.idOrganizzatore;
                this.viaggioAperto = viaggio.id;
            } catch (errore) {
                this.errore = errore.message || 'Impossibile caricare i partecipanti.';
            }
        },

        // Toglie un partecipante dal viaggio
        async rimuovi(viaggio, persona) {
            const conferma = window.confirm(
                `Vuoi rimuovere ${persona.nome} ${persona.cognome} dal viaggio "${viaggio.titolo}"?`
            );
            if (!conferma) {
                return;
            }

            this.occupato = true;
            this.errore = '';
            this.messaggio = '';
            try {
                await rimuoviPartecipanteAdmin(viaggio.id, persona.id);
                this.messaggio = 'Partecipante rimosso.';

                // ricarico l'elenco aggiornato
                const dettaglio = await caricaViaggio(viaggio.id);
                this.partecipanti = dettaglio.partecipantiLista;
                await this.caricaViaggi();
            } catch (errore) {
                this.errore = errore.message || 'Non è stato possibile rimuovere il partecipante.';
            } finally {
                this.occupato = false;
            }
        },

        // Formatta una data nel formato italiano
        formattaData(data) {
            if (!data) return '—';

            const parti = data.substring(0, 10).split('-');

            if (parti.length !== 3) return data;

            return `${parti[2]}/${parti[1]}/${parti[0]}`;
        },

        // Formatta il budget
        formattaBudget(budget) {
            return Number(budget).toLocaleString('it-IT', {
                style: 'currency',
                currency: 'EUR'
            });
        },

        // Restituisce il nome leggibile dello stato
        nomeStato(stato) {
            const stati = {
                attivo: 'Attivo',
                annullato: 'Annullato'
            };

            return stati[stato] || stato;
        }
    },

    mounted() {
        this.caricaViaggi();
        this.caricaCategorie();
    },

    template: `
        <section class="admin-page admin-viaggi">

            <!-- Intestazione -->
            <header class="admin-page-header">
                <div>
                    <span class="admin-eyebrow">AMMINISTRAZIONE</span>
                    <h1>Gestione viaggi</h1>
                    <p>
                        Consulta e gestisci tutti i viaggi pubblicati
                        sulla piattaforma.
                    </p>
                </div>
            </header>

            <!-- Statistiche -->
            <section class="admin-stats-grid">

                <article class="admin-stat-card">
                    <div class="admin-stat-icon">✈</div>
                    <div>
                        <span>Viaggi totali</span>
                        <strong>{{ statistiche.totale || 0 }}</strong>
                    </div>
                </article>

                <article class="admin-stat-card">
                    <div class="admin-stat-icon">✓</div>
                    <div>
                        <span>Attivi</span>
                        <strong>{{ statistiche.attivi || 0 }}</strong>
                    </div>
                </article>

                <article class="admin-stat-card">
                    <div class="admin-stat-icon">×</div>
                    <div>
                        <span>Annullati</span>
                        <strong>{{ statistiche.annullati || 0 }}</strong>
                    </div>
                </article>

            </section>

            <!-- Messaggi -->
            <div v-if="errore" class="admin-alert admin-alert-error">
                {{ errore }}
            </div>

            <div v-if="messaggio" class="admin-alert admin-alert-success">
                {{ messaggio }}
            </div>

            <!-- Sezione tabella -->
            <section class="admin-content-section">

                <div class="admin-section-heading">
                    <div>
                        <h2>Tutti i viaggi</h2>
                        <p>
                            {{ numeroRisultati }}
                            {{ numeroRisultati === 1 ? 'risultato' : 'risultati' }}
                        </p>
                    </div>
                </div>

                <!-- Filtri -->
                <div class="admin-filters">

                    <div class="admin-search">
                        <input
                            type="text"
                            v-model="ricerca"
                            placeholder="Cerca per titolo, destinazione o organizzatore..."
                            aria-label="Cerca viaggi"
                            @keyup.enter="applicaFiltri"
                        >
                    </div>

                    <select v-model="statoFiltro" @change="applicaFiltri" aria-label="Filtra per stato">
                        <option value="">Tutti gli stati</option>
                        <option value="attivo">Attivi</option>
                        <option value="annullato">Annullati</option>
                    </select>

                    <select v-model="categoriaFiltro" @change="applicaFiltri" aria-label="Filtra per categoria">
                        <option value="">Tutte le categorie</option>
                        <option
                            v-for="categoria in categorie"
                            :key="categoria.id"
                            :value="categoria.nome"
                        >
                            {{ categoria.nome }}
                        </option>
                    </select>

                    <button
                        type="button"
                        class="admin-filter-reset"
                        @click="resetFiltri"
                    >
                        Azzera
                    </button>

                </div>

                <!-- Tabella -->
                <div class="admin-table-container">

                    <div v-if="caricamento" class="admin-loading">
                        Caricamento viaggi...
                    </div>

                    <div
                        v-else-if="viaggi.length === 0"
                        class="admin-empty"
                    >
                        <h3>Nessun viaggio trovato</h3>
                        <p>
                            Non ci sono viaggi corrispondenti ai criteri
                            di ricerca selezionati.
                        </p>
                    </div>

                    <table v-else class="admin-table">

                        <thead>
                            <tr>
                                <th>Viaggio</th>
                                <th>Organizzatore</th>
                                <th>Date</th>
                                <th>Partecipanti</th>
                                <th>Budget</th>
                                <th>Stato</th>
                                <th>Azioni</th>
                            </tr>
                        </thead>

                        <tbody>
                            <template
                                v-for="viaggio in viaggi"
                                :key="viaggio.id"
                            >
                            <tr>
                                <td>
                                    <div class="admin-trip-info">
                                        <strong>{{ viaggio.titolo }}</strong>
                                        <span>
                                            {{ viaggio.destinazione }},
                                            {{ viaggio.paese }}
                                        </span>
                                        <small v-if="viaggio.categorie">
                                            {{ viaggio.categorie }}
                                        </small>
                                    </div>
                                </td>

                                <td>
                                    {{ viaggio.nome_organizzatore }}
                                    {{ viaggio.cognome_organizzatore }}
                                </td>

                                <td>
                                    <div class="admin-trip-dates">
                                        <span>
                                            {{ formattaData(viaggio.data_inizio) }}
                                        </span>
                                        <span>
                                            {{ formattaData(viaggio.data_fine) }}
                                        </span>
                                    </div>
                                </td>

                                <td>
                                    {{ viaggio.occupati }}
                                    /
                                    {{ viaggio.max_partecipanti }}
                                </td>

                                <td>
                                    {{ formattaBudget(viaggio.budget_indicativo) }}
                                </td>

                                <td>
                                    <span
                                        class="admin-status"
                                        :class="'status-' + viaggio.stato"
                                    >
                                        {{ nomeStato(viaggio.stato) }}
                                    </span>
                                </td>

                                <td>
                                    <div class="admin-trip-actions">

                                        <button
                                            type="button"
                                            class="admin-action-button"
                                            :aria-expanded="viaggioAperto === viaggio.id"
                                            @click="apriPartecipanti(viaggio)"
                                        >
                                            Partecipanti
                                        </button>

                                        <button
                                            v-if="viaggio.stato === 'attivo'"
                                            type="button"
                                            class="admin-action-button admin-action-danger"
                                            :disabled="occupato"
                                            @click="annulla(viaggio)"
                                        >
                                            Annulla
                                        </button>

                                    </div>
                                </td>
                            </tr>

                            <!-- PARTECIPANTI DEL VIAGGIO (si apre con il pulsante "Partecipanti") -->
                            <tr v-if="viaggioAperto === viaggio.id" class="admin-participants-row">
                                <td colspan="7">

                                    <p v-if="partecipanti.length === 0">
                                        Nessun partecipante.
                                    </p>

                                    <ul v-else class="admin-participants">
                                        <li
                                            v-for="persona in partecipanti"
                                            :key="persona.id"
                                        >
                                            <span>
                                                <strong>{{ persona.nome }} {{ persona.cognome }}</strong>
                                                {{ persona.corso }}
                                            </span>

                                            <span
                                                v-if="persona.id === idOrganizzatore"
                                                class="admin-no-actions"
                                            >
                                                Organizzatore
                                            </span>

                                            <button
                                                v-else
                                                type="button"
                                                class="admin-action-button admin-action-danger"
                                                :disabled="occupato"
                                                @click="rimuovi(viaggio, persona)"
                                            >
                                                Rimuovi
                                            </button>
                                        </li>
                                    </ul>

                                </td>
                            </tr>
                            </template>
                        </tbody>

                    </table>

                </div>

            </section>

        </section>
    `
};
