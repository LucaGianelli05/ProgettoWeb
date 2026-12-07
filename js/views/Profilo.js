export default {
    data() {
        return {
            modalitaModifica: false,
            messaggio: '',

            profilo: {
                nome: 'Studente',
                cognome: 'Unibo',
                email: 'ciao@studio.unibo.it',
                corso: 'Corso di studi da aggiungere',
                universita: 'Università di Bologna',
                sede: 'Cesena',
                anno: '',
                bio: '',
                interessi: []
            },

            profiloOriginale: null,

            interessiDisponibili: [
                'Mare',
                'Montagna',
                'Città',
                'Natura',
                'Avventura',
                'Relax',
                'Cultura',
                'Fotografia',
                'Sport',
                'Cibo'
            ],

            viaggiCompletati: []
        };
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

        salvaModifiche() {
            if (
                !this.profilo.nome.trim() ||
                !this.profilo.cognome.trim()
            ) {
                this.messaggio = 'Inserisci nome e cognome per continuare.';
                return;
            }

            this.profilo.nome = this.profilo.nome.trim();
            this.profilo.cognome = this.profilo.cognome.trim();
            this.profilo.bio = this.profilo.bio.trim();

            console.log('Profilo aggiornato:', this.profilo);

            this.modalitaModifica = false;
            this.profiloOriginale = null;
            this.messaggio = 'Profilo aggiornato correttamente.';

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

        toggleInteresse(interesse) {
            const indice = this.profilo.interessi.indexOf(interesse);

            if (indice === -1) {
                this.profilo.interessi.push(interesse);
            } else {
                this.profilo.interessi.splice(indice, 1);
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

                <aside class="profile-card">

                    <div class="profile-cover"></div>

                    <div class="profile-avatar">
                        <span>{{ iniziali }}</span>
                    </div>

                    <div class="profile-card-content">

                        <template v-if="!modalitaModifica">

                            <h2>{{ nomeCompleto }}</h2>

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
                                    placeholder="Il tuo nome"
                                >

                                <label for="profile-surname">
                                    Cognome
                                </label>

                                <input
                                    id="profile-surname"
                                    type="text"
                                    v-model="profilo.cognome"
                                    placeholder="Il tuo cognome"
                                >

                                <label for="profile-course">
                                    Corso di studi
                                </label>

                                <input
                                    id="profile-course"
                                    type="text"
                                    v-model="profilo.corso"
                                    placeholder="Il tuo corso di studi"
                                >

                                <label for="profile-year">
                                    Anno di corso
                                </label>

                                <select
                                    id="profile-year"
                                    v-model="profilo.anno">

                                    <option value="">
                                        Seleziona l'anno
                                    </option>

                                    <option value="1° anno">1° anno</option>
                                    <option value="2° anno">2° anno</option>
                                    <option value="3° anno">3° anno</option>
                                    <option value="Fuori corso">Fuori corso</option>

                                </select>

                                <label for="profile-city">
                                    Sede universitaria
                                </label>

                                <input
                                    id="profile-city"
                                    type="text"
                                    v-model="profilo.sede"
                                    placeholder="Es. Cesena"
                                >

                                <p class="profile-email-note">
                                    Email universitaria: {{ profilo.email }}
                                </p>

                            </div>

                        </template>

                    </div>

                </aside>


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

                        <textarea
                            v-else
                            v-model="profilo.bio"
                            rows="4"
                            maxlength="300"
                            placeholder="Racconta qualcosa di te, dei tuoi viaggi e delle esperienze che vorresti vivere..."
                        ></textarea>

                    </section>


                    <!-- INTERESSI -->

                    <section class="profile-section">

                        <h2>I miei interessi</h2>

                        <template v-if="!modalitaModifica">

                            <div
                                v-if="profilo.interessi.length > 0"
                                class="profile-interests">

                                <span
                                    v-for="interesse in profilo.interessi"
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
                                    :key="interesse"
                                    type="button"
                                    :class="{
                                        selected: profilo.interessi.includes(interesse)
                                    }"
                                    @click="toggleInteresse(interesse)">

                                    {{ interesse }}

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

                            <div class="empty-trips-icon">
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
                                <span>→</span>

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
                        class="profile-message">

                        {{ messaggio }}

                    </p>

                </div>

            </div>

        </section>
    `
};
