import { caricaProfilo, salvaProfilo, caricaCategorie, formattaIntervalloDate } from '../data.js';
import { auth, logout } from '../auth.js';

export default {
    data() {
        return {
            modalitaModifica: false,
            messaggio: '',
            caricamento: true,
            occupato: false,

            profilo: {
                nome: '',
                cognome: '',
                email: '',
                corso: '',
                anno: '',
                bio: '',
                interessi: []           // id delle categorie scelte
            },

            profiloOriginale: null,

            interessiDisponibili: [],   // categorie dal database: [{ id, nome }]

            viaggiCompletati: []
        };
    },

    async mounted() {
        try {
            const dati = await caricaProfilo();
            const categorie = await caricaCategorie();

            this.interessiDisponibili = categorie.map(c => ({ id: Number(c.id), nome: c.nome }));
            this.profilo = {
                nome: dati.nome,
                cognome: dati.cognome,
                email: dati.email,
                corso: dati.corso,
                anno: dati.anno === null ? '' : Number(dati.anno),
                bio: dati.bio || '',
                interessi: dati.interessi.map(c => Number(c.id))
            };
            this.viaggiCompletati = dati.viaggi_fatti.map(v => ({
                id: Number(v.id),
                destinazione: v.destinazione,
                date: formattaIntervalloDate(v.data_inizio, v.data_fine)
            }));
        } catch (e) {
            this.messaggio = e.message;
        } finally {
            this.caricamento = false;
        }
    },

    computed: {
        iniziali() {
            const nome = this.profilo.nome.trim();
            const cognome = this.profilo.cognome.trim();

            return (
                (nome.charAt(0) + cognome.charAt(0))
                .toUpperCase()
            );
        },

        nomeCompleto() {
            return `${this.profilo.nome} ${this.profilo.cognome}`.trim();
        },

        // Nomi degli interessi selezionati, per la visualizzazione
        nomiInteressi() {
            return this.interessiDisponibili
                .filter(c => this.profilo.interessi.includes(c.id))
                .map(c => c.nome);
        }
    },

    methods: {
        attivaModifica() {
            this.profiloOriginale = JSON.parse(
                JSON.stringify(this.profilo)
            );

            this.modalitaModifica = true;
            this.messaggio = '';
        },

        // PUT /api/profilo
        async salvaModifiche() {
            if (
                !this.profilo.nome.trim() ||
                !this.profilo.cognome.trim()
            ) {
                this.messaggio = 'Inserisci nome e cognome per continuare.';
                return;
            }

            this.occupato = true;
            try {
                const utente = await salvaProfilo({
                    nome: this.profilo.nome.trim(),
                    cognome: this.profilo.cognome.trim(),
                    corso: this.profilo.corso.trim(),
                    anno: this.profilo.anno === '' ? null : this.profilo.anno,
                    bio: this.profilo.bio.trim(),
                    interessi: this.profilo.interessi
                });

                auth.utente = utente;   // aggiorna anche la navbar
                this.profilo.nome = utente.nome;
                this.profilo.cognome = utente.cognome;
                this.profilo.corso = utente.corso;
                this.profilo.bio = utente.bio || '';

                this.modalitaModifica = false;
                this.profiloOriginale = null;
                this.messaggio = 'Profilo aggiornato correttamente.';
            } catch (e) {
                this.messaggio = e.message;
            } finally {
                this.occupato = false;
            }
        },

        annullaModifiche() {
            if (this.profiloOriginale) {
                this.profilo = JSON.parse(
                    JSON.stringify(this.profiloOriginale)
                );
            }

            this.modalitaModifica = false;
            this.profiloOriginale = null;
            this.messaggio = '';
        },

        toggleInteresse(id) {
            const indice = this.profilo.interessi.indexOf(id);

            if (indice === -1) {
                this.profilo.interessi.push(id);
            } else {
                this.profilo.interessi.splice(indice, 1);
            }
        },

        // POST /api/auth/logout, poi torna alla Home
        async esci() {
            try {
                await logout();
                this.$router.push('/');
            } catch (e) {
                this.messaggio = e.message;
            }
        },

        vaiEsplora() {
            this.$router.push('/esplora');
        }
    },

    template: `
        <section class="profile-page">

            <!-- INTRODUZIONE -->

            <div class="profile-heading">

                <span class="eyebrow">
                    IL TUO SPAZIO
                </span>

                <h1>Il mio profilo</h1>

                <p>
                    Le persone rendono speciale ogni partenza.
                </p>

            </div>


            <!-- CONTENUTO PRINCIPALE -->

            <div class="profile-layout">

                <!-- SCHEDA PERSONALE -->

                <div class="profile-card">

                    <div class="profile-cover"></div>

                    <div class="profile-avatar" aria-hidden="true">
                        <span>{{ iniziali }}</span>
                    </div>

                    <div class="profile-card-content">

                        <template v-if="!modalitaModifica">

                            <h2>{{ caricamento ? 'Caricamento...' : nomeCompleto }}</h2>

                            <p class="profile-course">
                                {{ profilo.corso }}
                            </p>

                            <div class="profile-email">

                                <span>
                                    Email universitaria · Visibile solo a te
                                </span>

                                <strong>
                                    {{ profilo.email }}
                                </strong>

                            </div>

                            <button
                                type="button"
                                class="profile-edit-button"
                                @click="attivaModifica">

                                Modifica profilo

                            </button>

                            <button
                                type="button"
                                class="profile-logout-button"
                                @click="esci">

                                Esci

                            </button>

                        </template>


                        <!-- MODIFICA DATI PERSONALI -->

                        <template v-else>

                            <h2>Modifica i tuoi dati</h2>

                            <div class="profile-form">

                                <label for="profile-name">
                                    Nome
                                </label>

                                <input
                                    id="profile-name"
                                    type="text"
                                    v-model="profilo.nome"
                                    autocomplete="given-name"
                                    placeholder="Il tuo nome"
                                >

                                <label for="profile-surname">
                                    Cognome
                                </label>

                                <input
                                    id="profile-surname"
                                    type="text"
                                    v-model="profilo.cognome"
                                    autocomplete="family-name"
                                    placeholder="Il tuo cognome"
                                >

                                <label for="profile-course">
                                    Corso di studi
                                </label>

                                <input
                                    id="profile-course"
                                    autocomplete="off"
                                    type="text"
                                    v-model="profilo.corso"
                                    placeholder="Il tuo corso di studi"
                                >

                                <label for="profile-year">
                                    Anno di corso
                                </label>

                                <select
                                    id="profile-year"
                                    autocomplete="off"
                                    v-model="profilo.anno">

                                    <option value="">
                                        Seleziona l'anno
                                    </option>

                                    <option :value="1">1° anno</option>
                                    <option :value="2">2° anno</option>
                                    <option :value="3">3° anno</option>
                                    <option :value="4">4° anno</option>
                                    <option :value="5">5° anno</option>
                                    <option :value="6">Fuori corso</option>

                                </select>

                                <p class="profile-email-note">
                                    Email universitaria: {{ profilo.email }}
                                </p>

                            </div>

                        </template>

                    </div>

                </div>


                <!-- INFORMAZIONI -->

                <div class="profile-information">

                    <!-- BIOGRAFIA -->

                    <section class="profile-section">

                        <h2>Qualcosa su di me</h2>

                        <template v-if="!modalitaModifica">

                            <p v-if="profilo.bio">
                                {{ profilo.bio }}
                            </p>

                            <p v-else class="profile-placeholder">
                                Non hai ancora scritto una bio.
                                Racconta come ti piace viaggiare e cosa cerchi
                                nei tuoi prossimi compagni di avventura.
                            </p>

                        </template>

                        <template v-else>
                            <label for="profile-bio" class="testo-nascosto">Qualcosa su di me</label>
                            <textarea
                                id="profile-bio"
                                autocomplete="off"
                                v-model="profilo.bio"
                                rows="4"
                                maxlength="300"
                                placeholder="Racconta qualcosa di te, dei tuoi viaggi e delle esperienze che vorresti vivere..."
                            ></textarea>
                        </template>

                    </section>


                    <!-- INTERESSI -->

                    <section class="profile-section">

                        <h2>I miei interessi</h2>

                        <template v-if="!modalitaModifica">

                            <div
                                v-if="nomiInteressi.length > 0"
                                class="profile-interests">

                                <span
                                    v-for="interesse in nomiInteressi"
                                    :key="interesse"
                                    class="interest-tag">

                                    {{ interesse }}

                                </span>

                            </div>

                            <p v-else class="profile-placeholder">
                                Aggiungi i tuoi interessi da
                                “Modifica profilo”.
                            </p>

                        </template>


                        <!-- SELEZIONE INTERESSI -->

                        <div
                            v-else
                            class="interest-selection">

                            <p>
                                Seleziona gli argomenti che ti interessano.
                            </p>

                            <div class="interest-options">

                                <button
                                    v-for="interesse in interessiDisponibili"
                                    :key="interesse.id"
                                    type="button"
                                    :class="{
                                        selected: profilo.interessi.includes(interesse.id)
                                    }"
                                    :aria-pressed="profilo.interessi.includes(interesse.id)"
                                    @click="toggleInteresse(interesse.id)">

                                    {{ interesse.nome }}

                                </button>

                            </div>

                        </div>

                    </section>


                    <!-- VIAGGI COMPLETATI -->

                    <section class="profile-section completed-trips-section">

                        <div class="section-title-row">

                            <h2>Viaggi fatti</h2>

                            <span class="trips-counter">
                                {{ viaggiCompletati.length }}
                            </span>

                        </div>

                        <div
                            v-if="viaggiCompletati.length === 0"
                            class="empty-trips">

                            <div class="empty-trips-icon" aria-hidden="true">
                                <span>♧</span>
                            </div>

                            <h3>
                                Il primo ricordo ti aspetta.
                            </h3>

                            <p>
                                Qui troverai i viaggi completati.
                                Per ora non ci sono viaggi personali
                                collegati al profilo.
                            </p>

                            <button
                                type="button"
                                class="explore-profile-button"
                                @click="vaiEsplora">

                                Trova la prossima meta
                                <span aria-hidden="true">→</span>

                            </button>

                        </div>

                        <div
                            v-else
                            class="completed-trips-list">

                            <article
                                v-for="viaggio in viaggiCompletati"
                                :key="viaggio.id"
                                class="completed-trip-card">

                                <h3>{{ viaggio.destinazione }}</h3>

                                <p>{{ viaggio.date }}</p>

                            </article>

                        </div>

                    </section>


                    <!-- AZIONI MODIFICA -->

                    <div
                        v-if="modalitaModifica"
                        class="profile-edit-actions">

                        <button
                            type="button"
                            class="profile-save-button"
                            :disabled="occupato"
                            @click="salvaModifiche">

                            Salva modifiche

                        </button>

                        <button
                            type="button"
                            class="profile-cancel-button"
                            @click="annullaModifiche">

                            Annulla

                        </button>

                    </div>

                    <p
                        v-if="messaggio"
                        class="profile-message"
                        role="status">

                        {{ messaggio }}

                    </p>

                </div>

            </div>

        </section>
    `
};
