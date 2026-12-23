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

                this.viaggi = dati.viaggi;
                this.statistiche = dati.statistiche;

            } catch (errore) {
                this.errore = errore.message;
            } finally {
                this.caricamento = false;
            }
        },

        // Carica le categorie disponibili
        async caricaCategorie() {
            try {
                this.categorie = await caricaCategorie();
            } catch (errore) {
                this.errore = errore.message;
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
            const motivo = prompt('Motivo dell\'annullamento di "' + viaggio.titolo + '":');

            if (motivo === null) {
                return;   // l'admin ha premuto Annulla
            }

            this.occupato = true;
            this.errore = '';
            this.messaggio = '';
            try {
                await annullaViaggio(viaggio.id, motivo);
                this.messaggio = 'Viaggio annullato. I partecipanti hanno ricevuto una notifica.';
                await this.caricaViaggi();
            } catch (errore) {
                this.errore = errore.message;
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
                this.errore = errore.message;
            }
        },

        // Toglie un partecipante dal viaggio
        async rimuovi(viaggio, persona) {
            const nome = persona.nome + ' ' + persona.cognome;
            if (!confirm('Vuoi rimuovere ' + nome + ' dal viaggio "' + viaggio.titolo + '"?')) {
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
                this.errore = errore.message;
            } finally {
                this.occupato = false;
            }
        },

        // Da "2027-06-15" a "15/06/2027"
        formattaData(data) {
            const parti = data.split('-');
            return parti[2] + '/' + parti[1] + '/' + parti[0];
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
            <div class="admin-stats-grid">

                <div class="admin-stat-card">
                    <div class="admin-stat-icon" aria-hidden="true">✈</div>
                    <div>
                        <span>Viaggi totali</span>
                        <strong>{{ statistiche.totale }}</strong>
                    </div>
                </div>

                <div class="admin-stat-card">
                    <div class="admin-stat-icon" aria-hidden="true">✓</div>
                    <div>
                        <span>Attivi</span>
                        <strong>{{ statistiche.attivi || 0 }}</strong>
                    </div>
                </div>

                <div class="admin-stat-card">
                    <div class="admin-stat-icon" aria-hidden="true">×</div>
                    <div>
                        <span>Annullati</span>
                        <strong>{{ statistiche.annullati || 0 }}</strong>
                    </div>
                </div>

            </div>

            <!-- Messaggi -->
            <div v-if="errore" class="admin-alert admin-alert-error" role="alert">
                {{ errore }}
            </div>

            <div v-if="messaggio" class="admin-alert admin-alert-success" role="status">
                {{ messaggio }}
            </div>

            <!-- Sezione tabella -->
            <section class="admin-content-section">

                <div class="admin-section-heading">
                    <div>
                        <h2>Tutti i viaggi</h2>
                        <p>
                            {{ viaggi.length }}
                            {{ viaggi.length === 1 ? 'risultato' : 'risultati' }}
                        </p>
                    </div>
                </div>

                <!-- Filtri -->
                <div class="admin-filters">

                    <div class="admin-search">
                        <label for="cerca-viaggi" class="testo-nascosto">Cerca viaggi</label>
                        <input
                            id="cerca-viaggi"
                            type="text"
                            autocomplete="off"
                            v-model="ricerca"
                            placeholder="Cerca per titolo, destinazione o organizzatore..."
                            @keyup.enter="applicaFiltri"
                        >
                    </div>

                    <label for="filtro-stato" class="testo-nascosto">Filtra per stato</label>
                    <select id="filtro-stato" autocomplete="off" v-model="statoFiltro" @change="applicaFiltri">
                        <option value="">Tutti gli stati</option>
                        <option value="attivo">Attivi</option>
                        <option value="annullato">Annullati</option>
                    </select>

                    <label for="filtro-categoria" class="testo-nascosto">Filtra per categoria</label>
                    <select id="filtro-categoria" autocomplete="off" v-model="categoriaFiltro" @change="applicaFiltri">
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

                    <div v-if="caricamento" class="admin-loading" role="status">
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
                                <th scope="col">Viaggio</th>
                                <th scope="col">Organizzatore</th>
                                <th scope="col">Date</th>
                                <th scope="col">Partecipanti</th>
                                <th scope="col">Budget</th>
                                <th scope="col">Stato</th>
                                <th scope="col">Azioni</th>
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
                                    {{ Number(viaggio.budget_indicativo) }} €
                                </td>

                                <td>
                                    <span
                                        class="admin-status"
                                        :class="'status-' + viaggio.stato"
                                    >
                                        {{ viaggio.stato === 'attivo' ? 'Attivo' : 'Annullato' }}
                                    </span>
                                </td>

                                <td>
                                    <div class="admin-trip-actions">

                                        <button
                                            type="button"
                                            class="admin-action-button"
                                            :aria-expanded="viaggioAperto === viaggio.id"
                                            :aria-label="'Partecipanti di ' + viaggio.titolo"
                                            @click="apriPartecipanti(viaggio)"
                                        >
                                            Partecipanti
                                        </button>

                                        <button
                                            v-if="viaggio.stato === 'attivo'"
                                            type="button"
                                            class="admin-action-button admin-action-danger"
                                            :aria-label="'Annulla ' + viaggio.titolo"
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
                                                :aria-label="'Rimuovi ' + persona.nome + ' ' + persona.cognome"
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
