import { caricaViaggi, caricaCategorie } from '../data.js';

export default {
    data() {
        return {
            ricerca: '',
            categoriaSelezionata: 'Tutti',
            filtriAperti: false,
            categorie: ['Tutti'],
            viaggi: [],
            caricamento: true,
            errore: ''
        };
    },

    // Viaggi e categorie arrivano dalle API PHP
    async mounted() {
        try {
            this.viaggi = await caricaViaggi();

            const categorie = await caricaCategorie();
            for (const categoria of categorie) {
                this.categorie.push(categoria.nome);
            }
        } catch (e) {
            this.errore = e.message;
        } finally {
            this.caricamento = false;
        }
    },

    computed: {
        // Ricerca e filtro per categoria lato client, senza modificare l'array originale
        viaggiFiltrati() {
            const testoRicerca = this.ricerca.trim().toLowerCase();

            return this.viaggi.filter(viaggio => {
                const corrispondeRicerca =
                    viaggio.destinazione.toLowerCase().includes(testoRicerca) ||
                    viaggio.paese.toLowerCase().includes(testoRicerca) ||
                    viaggio.titolo.toLowerCase().includes(testoRicerca);

                const corrispondeCategoria =
                    this.categoriaSelezionata === 'Tutti' ||
                    viaggio.categorie.includes(this.categoriaSelezionata);

                const haPostiDisponibili = viaggio.postiLiberi > 0;

                return corrispondeRicerca && corrispondeCategoria && haPostiDisponibili;
            });
        }
    },

    methods: {
        apriFiltri() {
            this.filtriAperti = !this.filtriAperti;
        },

        selezionaCategoria(categoria) {
            this.categoriaSelezionata = categoria;
        },

        resetFiltri() {
            this.categoriaSelezionata = 'Tutti';
            this.ricerca = '';
        },

        apriDettaglio(viaggio) {
            this.$router.push({
                name: 'dettaglio-viaggio',
                params: {
                    id: viaggio.id
                }
            });
        }
    },

    template: `
        <section class="explore-page">

            <!-- INTRODUZIONE -->

            <div class="explore-heading">

                <span class="eyebrow">
                    PARTIAMO DA QUI
                </span>

                <h1>
                    Dove andiamo?
                </h1>

                <p>
                    Trova un viaggio. Conosci la tua compagnia.
                </p>

            </div>


            <!-- RICERCA E FILTRI -->

            <div class="explore-search-section">

                <label for="ricerca-viaggio">
                    Cerca un viaggio
                </label>

                <div class="explore-search-row">

                    <div class="search-container">

                        <svg role="presentation" aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg">

                            <circle
                                cx="11"
                                cy="11"
                                r="7"
                                stroke="currentColor"
                                stroke-width="1.8"
                            />

                            <path
                                d="M16 16L21 21"
                                stroke="currentColor"
                                stroke-width="1.8"
                                stroke-linecap="round"
                            />

                        </svg>

                        <input
                            id="ricerca-viaggio"
                            type="search"
                            v-model="ricerca"
                            placeholder="Dove vorresti andare?"
                        >

                    </div>

                    <button
                        type="button"
                        class="filter-button"
                        :class="{ active: filtriAperti }"
                        @click="apriFiltri"
                        :aria-expanded="filtriAperti"
                        aria-controls="pannello-filtri">

                        <svg role="presentation" aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg">

                            <path
                                d="M4 7H20M4 17H20"
                                stroke="currentColor"
                                stroke-width="1.8"
                                stroke-linecap="round"
                            />

                            <circle
                                cx="9"
                                cy="7"
                                r="2"
                                fill="white"
                                stroke="currentColor"
                                stroke-width="1.8"
                            />

                            <circle
                                cx="15"
                                cy="17"
                                r="2"
                                fill="white"
                                stroke="currentColor"
                                stroke-width="1.8"
                            />

                        </svg>

                        Filtri

                    </button>

                </div>


                <!-- PANNELLO FILTRI -->

                <div
                    v-show="filtriAperti"
                    id="pannello-filtri"
                    class="filter-panel">

                    <div class="filter-panel-heading">

                        <strong>
                            Categoria del viaggio
                        </strong>

                        <button
                            type="button"
                            @click="resetFiltri">
                            Azzera
                        </button>

                    </div>

                    <div class="filter-options">

                        <button
                            v-for="categoria in categorie"
                            :key="categoria"
                            type="button"
                            :class="{
                                active: categoriaSelezionata === categoria
                            }"
                            :aria-pressed="categoriaSelezionata === categoria"
                            @click="selezionaCategoria(categoria)">

                            {{ categoria }}

                        </button>

                    </div>

                </div>

            </div>


            <!-- INTESTAZIONE RISULTATI -->

            <div class="trips-heading">

                <h2>
                    In cerca di compagni
                </h2>

                <span role="status">
                    {{ viaggiFiltrati.length }}
                    {{ viaggiFiltrati.length === 1 ? 'viaggio' : 'viaggi' }}
                </span>

            </div>


            <!-- ELENCO VIAGGI -->

            <p v-if="caricamento" class="no-trips" role="status">
                Caricamento dei viaggi...
            </p>

            <p v-else-if="errore" class="no-trips" role="alert">
                {{ errore }}
            </p>

            <div
                v-else-if="viaggiFiltrati.length > 0"
                class="trips-list">

                <article
                    v-for="viaggio in viaggiFiltrati"
                    :key="viaggio.id"
                    class="trip-card">

                    <!-- IMMAGINE / ILLUSTRAZIONE -->

                    <div
                        class="trip-image"
                        :class="'trip-image--' + viaggio.illustrazione">

                        <!-- Foto del viaggio, se c'e'. Se il link non funziona la togliamo e torna l'illustrazione -->
                        <img
                            v-if="viaggio.immagine"
                            :src="viaggio.immagine"
                            :alt="'Foto di ' + viaggio.destinazione"
                            @error="viaggio.immagine = ''"
                        >

                        <svg role="presentation" aria-hidden="true"
                            v-else
                            viewBox="0 0 600 250"
                            preserveAspectRatio="xMidYMid slice"
                            xmlns="http://www.w3.org/2000/svg">

                            <!-- Sole -->

                            <circle
                                cx="470"
                                cy="65"
                                r="32"
                                class="illustration-sun"
                            />

                            <!-- Edifici -->

                            <g class="illustration-buildings">

                                <path d="M75 155V82L105 58L135 82V155Z"/>
                                <path d="M145 155V65L175 42L205 65V155Z"/>
                                <path d="M215 155V77L245 53L275 77V155Z"/>
                                <path d="M285 155V58L315 34L345 58V155Z"/>

                                <path d="M365 155V72L395 48L425 72V155Z"/>

                            </g>

                            <!-- Finestre -->

                            <g class="illustration-windows">

                                <path d="M91 96V108M91 125V137"/>
                                <path d="M161 84V96M161 115V127"/>
                                <path d="M231 96V108M231 125V137"/>
                                <path d="M301 78V90M301 108V120"/>
                                <path d="M381 91V103M381 120V132"/>

                            </g>

                            <!-- Paesaggio -->

                            <path
                                class="illustration-hill"
                                d="M0 170C100 140 175 165 260 170C360 178 445 205 600 160V250H0Z"
                            />

                            <path
                                class="illustration-road"
                                d="M0 195C120 168 190 190 300 205C420 222 500 203 600 180"
                            />

                        </svg>

                    </div>


                    <!-- CONTENUTO SCHEDA -->

                    <div class="trip-content">

                        <!-- LOCALITÀ E STATO -->

                        <div class="trip-location-row">

                            <span class="trip-location">

                                <svg role="presentation" aria-hidden="true"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg">

                                    <path
                                        d="M20 10C20 15 12 22 12 22C12 22 4 15 4 10C4 5.6 7.6 2 12 2C16.4 2 20 5.6 20 10Z"
                                        stroke="currentColor"
                                        stroke-width="1.7"
                                    />

                                    <circle
                                        cx="12"
                                        cy="10"
                                        r="2.5"
                                        stroke="currentColor"
                                        stroke-width="1.7"
                                    />

                                </svg>

                                {{ viaggio.localita }}

                            </span>

                            <span class="trip-status">
                                {{ viaggio.stato }}
                            </span>

                        </div>


                        <!-- TITOLO -->

                        <h3 class="trip-title">
                            {{ viaggio.titolo }}
                        </h3>


                        <!-- DATE E DURATA -->

                        <div class="trip-details">

                            <div class="trip-detail">

                                <svg role="presentation" aria-hidden="true"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg">

                                    <rect
                                        x="3"
                                        y="5"
                                        width="18"
                                        height="16"
                                        rx="2"
                                        stroke="currentColor"
                                        stroke-width="1.7"
                                    />

                                    <path
                                        d="M7 3V7M17 3V7M3 10H21"
                                        stroke="currentColor"
                                        stroke-width="1.7"
                                        stroke-linecap="round"
                                    />

                                </svg>

                                <span>
                                    {{ viaggio.dataLabel }}
                                    <span class="detail-separator">·</span>
                                    {{ viaggio.durata }}
                                </span>

                            </div>


                            <!-- POSTI E MEZZO -->

                            <div class="trip-detail">

                                <svg role="presentation" aria-hidden="true"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg">

                                    <circle
                                        cx="9"
                                        cy="8"
                                        r="3"
                                        stroke="currentColor"
                                        stroke-width="1.7"
                                    />

                                    <path
                                        d="M3 20V18C3 15.8 4.8 14 7 14H11C13.2 14 15 15.8 15 18V20"
                                        stroke="currentColor"
                                        stroke-width="1.7"
                                        stroke-linecap="round"
                                    />

                                    <path
                                        d="M16 5.5C17.7 5.5 19 6.8 19 8.5C19 9.9 18.1 11 17 11.4M17 14C19.2 14 21 15.8 21 18V20"
                                        stroke="currentColor"
                                        stroke-width="1.7"
                                        stroke-linecap="round"
                                    />

                                </svg>

                                <span>
                                    {{ viaggio.postiLiberi }}
                                    {{ viaggio.postiLiberi === 1 ? 'posto libero' : 'posti liberi' }}
                                    <span class="detail-separator">·</span>
                                    {{ viaggio.mezzo }}
                                </span>

                            </div>

                        </div>


                        <!-- PREZZO E DETTAGLIO -->

                        <div class="trip-card-footer">

                            <div class="trip-price">

                                <strong>
                                    €{{ viaggio.prezzo }}
                                </strong>

                                <span>
                                    / persona, {{ viaggio.tipoPrezzo }}
                                </span>

                            </div>

                            <button
                                type="button"
                                class="trip-discover-button"
                                :aria-label="'Scopri ' + viaggio.titolo"
                                @click="apriDettaglio(viaggio)">

                                Scopri

                            </button>

                        </div>

                    </div>

                </article>

            </div>


            <!-- NESSUN RISULTATO -->

            <div
                v-else
                class="no-trips">

                <h3>
                    Non abbiamo trovato viaggi
                </h3>

                <p>
                    Prova a cambiare destinazione o categoria.
                </p>

                <button
                    type="button"
                    @click="resetFiltri">

                    Cancella filtri

                </button>

            </div>

        </section>
    `
};