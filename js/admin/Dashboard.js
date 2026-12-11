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

    async mounted() {
        await this.caricaDati();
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
                console.error('Errore caricamento dashboard:', errore);
                this.errore = errore.message || 'Impossibile caricare i dati della dashboard.';
            } finally {
                this.caricamento = false;
            }
        },

        // Formatta i numeri secondo lo standard italiano
        formattaNumero(valore) {
            return new Intl.NumberFormat('it-IT').format(Number(valore) || 0);
        },

        // Converte una data SQL nel formato italiano
        formattaData(data) {
            if (!data) return '-';

            const [anno, mese, giorno] = data.split('-');
            return `${giorno}/${mese}/${anno}`;
        },

        // Traduce lo stato del viaggio in una dicitura leggibile
        etichettaStato(stato) {
            const stati = {
                attivo: 'Attivo',
                annullato: 'Annullato',
                nascosto: 'Nascosto'
            };

            return stati[stato] || stato;
        }
    },

    template: `
        <main class="admin-dashboard">

            <header class="dashboard-header">
                <div>
                    <span class="dashboard-sottotitolo">AREA AMMINISTRATIVA</span>
                    <h1>Dashboard</h1>
                    <p>Panoramica generale della piattaforma UniTrip.</p>
                </div>

                <button
                    class="dashboard-refresh"
                    @click="caricaDati"
                    :disabled="caricamento"
                >
                    <span>↻</span>
                    Aggiorna
                </button>
            </header>

            <!-- Caricamento -->
            <div v-if="caricamento" class="dashboard-messaggio">
                Caricamento dei dati...
            </div>

            <!-- Errore -->
            <div v-else-if="errore" class="dashboard-errore">
                <p>{{ errore }}</p>
                <button @click="caricaDati">Riprova</button>
            </div>

            <template v-else>

                <!-- Statistiche -->
                <section class="dashboard-statistiche">

                    <article class="stat-card">
                        <div class="stat-card-top">
                            <span class="stat-label">Utenti registrati</span>
                            <span class="stat-icon">♙</span>
                        </div>
                        <strong class="stat-valore">
                            {{ formattaNumero(statistiche.utenti_registrati) }}
                        </strong>
                        <span class="stat-descrizione">
                            Utenti presenti sulla piattaforma
                        </span>
                    </article>

                    <article class="stat-card">
                        <div class="stat-card-top">
                            <span class="stat-label">Viaggi attivi</span>
                            <span class="stat-icon">⌖</span>
                        </div>
                        <strong class="stat-valore">
                            {{ formattaNumero(statistiche.viaggi_attivi) }}
                        </strong>
                        <span class="stat-descrizione">
                            Viaggi attualmente disponibili
                        </span>
                    </article>

                    <article class="stat-card">
                        <div class="stat-card-top">
                            <span class="stat-label">Iscrizioni confermate</span>
                            <span class="stat-icon">✓</span>
                        </div>
                        <strong class="stat-valore">
                            {{ formattaNumero(statistiche.iscrizioni_confermate) }}
                        </strong>
                        <span class="stat-descrizione">
                            Partecipazioni confermate
                        </span>
                    </article>

                    <article class="stat-card">
                        <div class="stat-card-top">
                            <span class="stat-label">Segnalazioni aperte</span>
                            <span class="stat-icon">!</span>
                        </div>
                        <strong class="stat-valore">
                            {{ formattaNumero(statistiche.segnalazioni_aperte) }}
                        </strong>
                        <span class="stat-descrizione">
                            Segnalazioni da gestire
                        </span>
                    </article>

                </section>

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

                    <div class="dashboard-tabella-wrapper">

                        <table class="dashboard-tabella">
                            <thead>
                                <tr>
                                    <th>Viaggio</th>
                                    <th>Organizzatore</th>
                                    <th>Periodo</th>
                                    <th>Partecipanti</th>
                                    <th>Stato</th>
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
                                        {{ formattaNumero(viaggio.partecipanti) }}
                                    </td>

                                    <td>
                                        <span
                                            class="viaggio-stato"
                                            :class="'stato-' + viaggio.stato"
                                        >
                                            {{ etichettaStato(viaggio.stato) }}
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

        </main>
    `
};
