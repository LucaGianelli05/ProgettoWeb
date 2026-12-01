export default {
    data() {
        return {
            modalitaModifica: false,

            profilo: {
                nome: 'Chiara',
                cognome: 'Mazzoli',
                email: 'chiara.mazzoli@studio.unibo.it',
                universita: 'Università di Bologna',
                corso: 'Ingegneria e Scienze Informatiche',
                sede: 'Cesena',
                anno: '3° anno',
                presentazione: 'Mi piace viaggiare, conoscere nuove persone e scoprire posti nuovi. Cerco compagni di viaggio con cui condividere nuove esperienze!',
                interessi: [
                    'Mare',
                    'Città',
                    'Avventura'
                ]
            },

            interessiDisponibili: [
                'Mare',
                'Città',
                'Natura',
                'Avventura',
                'Cultura',
                'Relax',
                'Sport'
            ],

            profiloOriginale: null,
            messaggio: ''
        };
    },

    computed: {
        iniziali() {
            return (
                this.profilo.nome.charAt(0) +
                this.profilo.cognome.charAt(0)
            ).toUpperCase();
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
                !this.profilo.cognome.trim() ||
                !this.profilo.presentazione.trim()
            ) {
                this.messaggio = 'Compila tutti i campi obbligatori.';
                return;
            }

            console.log('Profilo aggiornato:', this.profilo);

            this.modalitaModifica = false;
            this.profiloOriginale = null;
            this.messaggio = 'Profilo aggiornato correttamente!';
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

        logout() {
            const conferma = confirm(
                'Vuoi davvero uscire dal tuo account?'
            );

            if (conferma) {
                this.$router.push('/login');
            }
        }
    },

    template: `
        <section class="profile-page">

            <div class="profile-heading">

                <span class="eyebrow">LA TUA AREA PERSONALE</span>

                <h1>Il tuo profilo.</h1>

                <p>
                    Racconta qualcosa di te e condividi i tuoi interessi
                    con gli altri studenti.
                </p>

            </div>

            <div class="profile-container">

                <div class="profile-main">

                    <div class="profile-card">

                        <div class="profile-header">

                            <div class="profile-avatar">
                                {{ iniziali }}
                            </div>

                            <div class="profile-user-info">

                                <h2>
                                    {{ profilo.nome }}
                                    {{ profilo.cognome }}
                                </h2>

                                <p>{{ profilo.email }}</p>

                                <span class="profile-role">
                                    Studente UniTrip
                                </span>

                            </div>

                            <button
                                v-if="!modalitaModifica"
                                type="button"
                                class="edit-profile-button"
                                @click="attivaModifica">

                                Modifica profilo

                            </button>

                        </div>

                        <div class="profile-section">

                            <h3>Informazioni personali</h3>

                            <div v-if="!modalitaModifica">

                                <div class="profile-field">
                                    <span>Nome</span>
                                    <strong>{{ profilo.nome }}</strong>
                                </div>

                                <div class="profile-field">
                                    <span>Cognome</span>
                                    <strong>{{ profilo.cognome }}</strong>
                                </div>

                                <div class="profile-field">
                                    <span>Email universitaria</span>
                                    <strong>{{ profilo.email }}</strong>
                                </div>

                            </div>

                            <div v-else>

                                <div class="form-group">

                                    <label for="nome">
                                        Nome
                                    </label>

                                    <input
                                        id="nome"
                                        type="text"
                                        v-model.trim="profilo.nome"
                                        required
                                    >

                                </div>

                                <div class="form-group">

                                    <label for="cognome">
                                        Cognome
                                    </label>

                                    <input
                                        id="cognome"
                                        type="text"
                                        v-model.trim="profilo.cognome"
                                        required
                                    >

                                </div>

                                <div class="form-group">

                                    <label for="email">
                                        Email universitaria
                                    </label>

                                    <input
                                        id="email"
                                        type="email"
                                        v-model="profilo.email"
                                        disabled
                                    >

                                </div>

                            </div>

                        </div>

                        <div class="profile-section">

                            <h3>Formazione universitaria</h3>

                            <div v-if="!modalitaModifica">

                                <div class="profile-field">
                                    <span>Università</span>
                                    <strong>{{ profilo.universita }}</strong>
                                </div>

                                <div class="profile-field">
                                    <span>Corso di laurea</span>
                                    <strong>{{ profilo.corso }}</strong>
                                </div>

                                <div class="profile-field">
                                    <span>Sede</span>
                                    <strong>{{ profilo.sede }}</strong>
                                </div>

                                <div class="profile-field">
                                    <span>Anno di studio</span>
                                    <strong>{{ profilo.anno }}</strong>
                                </div>

                            </div>

                            <div v-else>

                                <div class="form-group">

                                    <label for="universita">
                                        Università
                                    </label>

                                    <input
                                        id="universita"
                                        type="text"
                                        v-model.trim="profilo.universita"
                                        required
                                    >

                                </div>

                                <div class="form-group">

                                    <label for="corso">
                                        Corso di laurea
                                    </label>

                                    <input
                                        id="corso"
                                        type="text"
                                        v-model.trim="profilo.corso"
                                        required
                                    >

                                </div>

                                <div class="form-group">

                                    <label for="sede">
                                        Sede
                                    </label>

                                    <input
                                        id="sede"
                                        type="text"
                                        v-model.trim="profilo.sede"
                                        required
                                    >

                                </div>

                                <div class="form-group">

                                    <label for="anno">
                                        Anno di studio
                                    </label>

                                    <select
                                        id="anno"
                                        v-model="profilo.anno">

                                        <option>1° anno</option>
                                        <option>2° anno</option>
                                        <option>3° anno</option>
                                        <option>Fuori corso</option>
                                        <option>Altro</option>

                                    </select>

                                </div>

                            </div>

                        </div>

                        <div class="profile-section">

                            <h3>Presentazione</h3>

                            <p v-if="!modalitaModifica">
                                {{ profilo.presentazione }}
                            </p>

                            <div v-else class="form-group">

                                <label for="presentazione">
                                    Parla di te
                                </label>

                                <textarea
                                    id="presentazione"
                                    v-model.trim="profilo.presentazione"
                                    rows="4"
                                    placeholder="Racconta qualcosa di te..."
                                    required>
                                </textarea>

                            </div>

                        </div>

                        <div class="profile-section">

                            <h3>Interessi di viaggio</h3>

                            <p v-if="!modalitaModifica">

                                <span
                                    v-for="interesse in profilo.interessi"
                                    :key="interesse"
                                    class="interest-tag">

                                    {{ interesse }}

                                </span>

                                <span v-if="profilo.interessi.length === 0">
                                    Nessun interesse selezionato.
                                </span>

                            </p>

                            <div v-else class="interests-selection">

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

                        <div
                            v-if="modalitaModifica"
                            class="profile-actions">

                            <button
                                type="button"
                                @click="annullaModifiche">

                                Annulla

                            </button>

                            <button
                                type="button"
                                @click="salvaModifiche">

                                Salva modifiche

                            </button>

                        </div>

                        <p
                            v-if="messaggio"
                            class="profile-message">

                            {{ messaggio }}

                        </p>

                    </div>

                    <div class="profile-account-actions">

                        <button
                            type="button"
                            @click="logout">

                            Esci dall'account

                        </button>

                    </div>

                </div>

            </div>

        </section>
    `
};
