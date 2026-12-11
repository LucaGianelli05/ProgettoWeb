import { richiestaAPI, jsonOptions } from '../data.js';

export default {
    data() {
        return {
            viaggi: [],
            statistiche: {
                totale: 0,
                attivi: 0,
                annullati: 0,
                nascosti: 0
            },

            ricerca: '',
            statoFiltro: '',
            categoriaFiltro: '',

            categorie: [],

            caricamento: false,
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
            this.messaggio = '';

            try {
                const parametri = new URLSearchParams({
                    ricerca: this.ricerca,
                    stato: this.statoFiltro,
                    categoria: this.categoriaFiltro
                });

                const dati = await richiestaAPI(
                    'admin/viaggi?' + parametri.toString()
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
                const dati = await richiestaAPI('categorie');
                this.categorie = Array.isArray(dati) ? dati : [];
            } catch (errore) {
                console.error('Errore caricamento categorie:', errore);
            }
        },

        // Applica i filtri
        applicaFiltri() {
            this.caricaViaggi();
        },

        // Pulisce tutti i filtri
        resetFiltri() {
            this.ricerca = '';
            this.statoFiltro = '';
            this.categoriaFiltro = '';
            this.caricaViaggi();
        },

        // Modifica lo stato di un viaggio
        async modificaStato(viaggio, nuovoStato) {
            let motivo = null;

            if (nuovoStato === 'annullato') {
                motivo = window.prompt(
                    'Inserisci il motivo dell\'annullamento:'
                );

                if (motivo === null) {
                    return;
                }

                motivo = motivo.trim();

                if (!motivo) {
                    alert('Devi inserire un motivo per annullare il viaggio.');
                    return;
                }

                if (motivo.length > 200) {
                    alert('Il motivo non può superare 200 caratteri.');
                    return;
                }

            } else {
                const azione = nuovoStato === 'nascosto'
                    ? 'nascondere'
                    : 'riattivare';

                const conferma = window.confirm(
                    `Vuoi davvero ${azione} il viaggio "${viaggio.titolo}"?`
                );

                if (!conferma) {
                    return;
                }
            }

            try {
                this.errore = '';
                this.messaggio = '';

                await richiestaAPI(
                    'admin/viaggi/' + viaggio.id + '/stato',
                    jsonOptions('PUT', {
                        stato: nuovoStato,
                        motivo: motivo
                    })
                );

                this.messaggio = 'Stato del viaggio aggiornato correttamente.';

                await this.caricaViaggi();

            } catch (errore) {
                this.errore = errore.message ||
                    'Non è stato possibile aggiornare il viaggio.';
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
                annullato: 'Annullato',
                nascosto: 'Nascosto'
            };

            return stati[stato] || stato;
        }
    },

    mounted() {
        this.caricaViaggi();
        this.caricaCategorie();
    },

    template: `
        <main class="admin-page admin-viaggi">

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

                <article class="admin-stat-card">
                    <div class="admin-stat-icon">◷</div>
                    <div>
                        <span>Nascosti</span>
                        <strong>{{ statistiche.nascosti || 0 }}</strong>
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
                            @keyup.enter="applicaFiltri"
                        >
                    </div>

                    <select v-model="statoFiltro" @change="applicaFiltri">
                        <option value="">Tutti gli stati</option>
                        <option value="attivo">Attivi</option>
                        <option value="annullato">Annullati</option>
                        <option value="nascosto">Nascosti</option>
                    </select>

                    <select v-model="categoriaFiltro" @change="applicaFiltri">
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
                            <tr
                                v-for="viaggio in viaggi"
                                :key="viaggio.id"
                            >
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
                                            v-if="viaggio.stato === 'attivo'"
                                            type="button"
                                            class="admin-action-button"
                                            @click="modificaStato(viaggio, 'nascosto')"
                                        >
                                            Nascondi
                                        </button>

                                        <button
                                            v-if="viaggio.stato === 'nascosto'"
                                            type="button"
                                            class="admin-action-button"
                                            @click="modificaStato(viaggio, 'attivo')"
                                        >
                                            Riattiva
                                        </button>

                                        <button
                                            v-if="viaggio.stato !== 'annullato'"
                                            type="button"
                                            class="admin-action-button admin-action-danger"
                                            @click="modificaStato(viaggio, 'annullato')"
                                        >
                                            Annulla
                                        </button>

                                        <span
                                            v-if="viaggio.stato === 'annullato'"
                                            class="admin-no-actions"
                                        >
                                            Nessuna azione
                                        </span>

                                    </div>
                                </td>
                            </tr>
                        </tbody>

                    </table>

                </div>

            </section>

        </main>
    `
};
