import { auth, logout } from '../auth.js';
import { caricaNotifiche, segnaNotificheLette, formattaData } from '../data.js';

export default {
    data() {
        return {
            auth: auth,
            menuAperto: false,
            notificheAperte: false,
            notifiche: [],
            nonLette: 0
        };
    },

    computed: {
        iniziali() {
            return (this.auth.utente.nome.charAt(0) + this.auth.utente.cognome.charAt(0)).toUpperCase();
        }
    },

    watch: {
        // chiude i menu e ricarica le notifiche quando si cambia pagina
        '$route'() {
            this.menuAperto = false;
            this.notificheAperte = false;
            this.aggiornaNotifiche();
        },

        // dopo il login (o il logout) aggiorniamo le notifiche
        'auth.utente'() {
            this.aggiornaNotifiche();
        }
    },

    mounted() {
        this.aggiornaNotifiche();
    },

    methods: {
        async esci() {
            this.menuAperto = false;
            await logout();
            this.$router.push('/');
        },

        // GET /api/notifiche (solo se l'utente ha fatto il login)
        async aggiornaNotifiche() {
            if (!this.auth.utente) {
                this.notifiche = [];
                this.nonLette = 0;
                return;
            }
            try {
                this.notifiche = await caricaNotifiche();
                this.nonLette = this.notifiche.filter(n => !Number(n.letta)).length;
            } catch (e) {
                console.error('Errore nel caricamento delle notifiche:', e);
            }
        },

        // Apre la campanella: le notifiche nuove restano evidenziate, ma il server le segna come lette
        async apriNotifiche() {
            this.notificheAperte = !this.notificheAperte;
            this.menuAperto = false;

            if (this.notificheAperte && this.nonLette > 0) {
                this.nonLette = 0;
                try {
                    await segnaNotificheLette();
                } catch (e) {
                    console.error(e);
                }
            }
        },

        apriMenu() {
            this.menuAperto = !this.menuAperto;
            this.notificheAperte = false;
        },

        // "2026-12-12 16:28:14" -> "12 dic 2026"
        dataNotifica(data) {
            return formattaData(data.slice(0, 10));
        }
    },

    template: `
        <header class="navbar">

            <router-link to="/" class="logo">
                <span class="logo-icon" aria-hidden="true">◈</span>
                UNITRIP.
            </router-link>

            <nav class="navbar-links" aria-label="Menu principale" v-if="auth.utente">
                <router-link to="/esplora">Esplora viaggi</router-link>
                <router-link to="/crea-viaggio">Crea viaggio</router-link>
                <router-link to="/i-miei-viaggi">I miei viaggi</router-link>
            </nav>

            <div class="navbar-user" v-if="auth.utente">

                <!-- NOTIFICHE -->
                <div class="notifiche-menu"
                    @keydown.esc="notificheAperte = false; $refs.campanella.focus()">
                    <button
                        type="button"
                        class="notifiche-button"
                        ref="campanella"
                        :aria-label="nonLette > 0 ? 'Notifiche, ' + nonLette + ' nuove' : 'Notifiche'"
                        aria-controls="lista-notifiche"
                        :aria-expanded="notificheAperte"
                        @click="apriNotifiche">

                        <svg viewBox="0 0 24 24" fill="none" role="presentation" aria-hidden="true">
                            <path d="M6 9C6 5.7 8.7 3 12 3C15.3 3 18 5.7 18 9V13.5L20 17H4L6 13.5V9Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
                            <path d="M10 20C10.4 20.6 11.1 21 12 21C12.9 21 13.6 20.6 14 20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                        </svg>

                        <span v-if="nonLette > 0" class="notifiche-badge">{{ nonLette }}</span>
                    </button>

                    <div id="lista-notifiche" class="notifiche-dropdown" v-show="notificheAperte">
                        <strong class="notifiche-titolo">Notifiche</strong>

                        <p v-if="notifiche.length === 0" class="notifiche-vuote">
                            Nessuna notifica.
                        </p>

                        <ul v-else>
                            <li
                                v-for="notifica in notifiche"
                                :key="notifica.id"
                                :class="{ 'notifica-nuova': !Number(notifica.letta) }">

                                <router-link
                                    v-if="notifica.id_viaggio"
                                    :to="{ name: 'dettaglio-viaggio', params: { id: notifica.id_viaggio } }">
                                    {{ notifica.testo }}
                                </router-link>
                                <span v-else>{{ notifica.testo }}</span>

                                <small>{{ dataNotifica(notifica.data_creazione) }}</small>
                            </li>
                        </ul>
                    </div>
                </div>

                <!-- PROFILO -->
                <div class="profile-menu"
                    @keydown.esc="menuAperto = false; $refs.profilo.focus()">
                    <button
                        type="button"
                        class="profile-link"
                        ref="profilo"
                        :aria-label="iniziali + ', menu utente'"
                        aria-controls="menu-utente"
                        :aria-expanded="menuAperto"
                        @click="apriMenu">
                        {{ iniziali }}
                    </button>

                    <ul id="menu-utente" class="profile-dropdown" v-show="menuAperto">
                        <li><router-link to="/profilo">Il mio profilo</router-link></li>
                        <li><button type="button" @click="esci">Esci</button></li>
                    </ul>
                </div>

            </div>

            <router-link v-else to="/login" class="login-link">
                Accedi / Registrati
            </router-link>

        </header>
    `
};
