import { caricaDashboardAdmin } from '../data.js';

export default {
    data() {
        return {
            statistiche: null,
            ultimiViaggi: [],
            caricamento: true,
            errore: null
        };
    },

    mounted() {
        this.caricaDati();
    },

    methods: {
        // Recupera le statistiche e gli ultimi viaggi dal database
        async caricaDati() {
            this.caricamento = true;
            this.errore = null;

            try {
                const dati = await caricaDashboardAdmin();

                this.statistiche = dati.statistiche;
                this.ultimiViaggi = dati.ultimi_viaggi;

            } catch (errore) {
                this.errore = errore.message;
            } finally {
                this.caricamento = false;
            }
        },

        // Da "2027-06-15" a "15/06/2027"
        formattaData(data) {
            const parti = data.split('-');
            return parti[2] + '/' + parti[1] + '/' + parti[0];
        }
    },

    template: `
        <section class="admin-dashboard">

            <header class="dashboard-header">
                <div>
                    <span class="dashboard-sottotitolo">AREA AMMINISTRATIVA</span>
                    <h1>Dashboard</h1>
                    <p>Panoramica generale della piattaforma UniTrip.</p>
                </div>

                <button
                    type="button"
                    class="dashboard-refresh"
                    @click="caricaDati"
                    :disabled="caricamento"
                >
                    <span aria-hidden="true">↻</span>
                    Aggiorna
                </button>
            </header>

            <!-- Caricamento -->
            <div v-if="caricamento" class="dashboard-messaggio" role="status">
                Caricamento dei dati...
            </div>

            <!-- Errore -->
            <div v-else-if="errore" class="dashboard-errore" role="alert">
                <p>{{ errore }}</p>
                <button type="button" @click="caricaDati">Riprova</button>
            </div>

            <template v-else>

                <!-- Statistiche -->
                <div class="dashboard-statistiche">

                    <div class="stat-card">
                        <div class="stat-card-top">
                            <span class="stat-label">Utenti registrati</span>
                            <span class="stat-icon" aria-hidden="true">♙</span>
                        </div>
                        <strong class="stat-valore">
                            {{ statistiche.utenti_registrati }}
                        </strong>
                        <span class="stat-descrizione">
                            Utenti presenti sulla piattaforma
                        </span>
                    </div>

                    <div class="stat-card">
                        <div class="stat-card-top">
                            <span class="stat-label">Viaggi attivi</span>
                            <span class="stat-icon" aria-hidden="true">⌖</span>
                        </div>
                        <strong class="stat-valore">
                            {{ statistiche.viaggi_attivi }}
                        </strong>
                        <span class="stat-descrizione">
                            Viaggi attualmente disponibili
                        </span>
                    </div>

                    <div class="stat-card">
                        <div class="stat-card-top">
                            <span class="stat-label">Iscrizioni confermate</span>
                            <span class="stat-icon" aria-hidden="true">✓</span>
                        </div>
                        <strong class="stat-valore">
                            {{ statistiche.iscrizioni_confermate }}
                        </strong>
                        <span class="stat-descrizione">
                            Partecipazioni confermate
                        </span>
                    </div>
                </div>

                <!-- Ultimi viaggi -->
                <section class="dashboard-sezione">

                    <div class="dashboard-sezione-header">
                        <div>
                            <h2>Ultimi viaggi</h2>
                            <p>I cinque viaggi creati più recentemente.</p>
                        </div>

                        <span class="dashboard-contatore">
                            {{ ultimiViaggi.length }} viaggi
                        </span>
                    </div>

                    <!-- tabindex: su mobile la tabella si scorre anche con la tastiera -->
                    <div
                        class="dashboard-tabella-wrapper"
                        tabindex="0"
                        role="region"
                        aria-label="Tabella degli ultimi viaggi"
                    >

                        <table class="dashboard-tabella">
                            <thead>
                                <tr>
                                    <th scope="col">Viaggio</th>
                                    <th scope="col">Organizzatore</th>
                                    <th scope="col">Periodo</th>
                                    <th scope="col">Partecipanti</th>
                                    <th scope="col">Stato</th>
                                </tr>
                            </thead>

                            <tbody>
                                <tr v-for="viaggio in ultimiViaggi" :key="viaggio.id">

                                    <td>
                                        <div class="viaggio-nome">
                                            {{ viaggio.titolo }}
                                        </div>
                                        <div class="viaggio-destinazione">
                                            {{ viaggio.destinazione }}, {{ viaggio.paese }}
                                        </div>
                                    </td>

                                    <td>
                                        {{ viaggio.nome_organizzatore }}
                                        {{ viaggio.cognome_organizzatore }}
                                    </td>

                                    <td>
                                        <div>{{ formattaData(viaggio.data_inizio) }}</div>
                                        <div class="viaggio-data-fine">
                                            {{ formattaData(viaggio.data_fine) }}
                                        </div>
                                    </td>

                                    <td>
                                        {{ viaggio.partecipanti }}
                                    </td>

                                    <td>
                                        <span
                                            class="viaggio-stato"
                                            :class="'stato-' + viaggio.stato"
                                        >
                                            {{ viaggio.stato === 'attivo' ? 'Attivo' : 'Annullato' }}
                                        </span>
                                    </td>

                                </tr>

                                <tr v-if="ultimiViaggi.length === 0">
                                    <td colspan="5" class="tabella-vuota">
                                        Non ci sono ancora viaggi da mostrare.
                                    </td>
                                </tr>
                            </tbody>
                        </table>

                    </div>
                </section>

            </template>

        </section>
    `
};
