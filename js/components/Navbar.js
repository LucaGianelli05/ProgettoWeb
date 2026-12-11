import { auth, logout } from '../auth.js';

export default {
    data() {
        return { auth: auth, menuAperto: false };
    },

    computed: {
        iniziali() {
            return (this.auth.utente.nome.charAt(0) + this.auth.utente.cognome.charAt(0)).toUpperCase();
        }
    },

    watch: {
        // chiude il menu quando si cambia pagina
        '$route'() { this.menuAperto = false; }
    },

    methods: {
        async esci() {
            this.menuAperto = false;
            await logout();
            this.$router.push('/');
        }
    },

    template: `
        <header class="navbar">

            <router-link to="/" class="logo">
                <span class="logo-icon">◈</span>
                UNITRIP.
            </router-link>

            <nav class="navbar-links" v-if="auth.utente">
                <router-link to="/esplora">Esplora viaggi</router-link>
                <router-link to="/crea-viaggio">Crea viaggio</router-link>
                <router-link to="/i-miei-viaggi">I miei viaggi</router-link>
            </nav>

            <div class="profile-menu" v-if="auth.utente">
                <button
                    type="button"
                    class="profile-link"
                    aria-label="Menu utente"
                    aria-haspopup="true"
                    aria-controls="menu-utente"
                    :aria-expanded="menuAperto"
                    @click="menuAperto = !menuAperto">
                    {{ iniziali }}
                </button>

                <ul id="menu-utente" class="profile-dropdown" v-show="menuAperto">
                    <li><router-link to="/profilo">Il mio profilo</router-link></li>
                    <li><button type="button" @click="esci">Esci</button></li>
                </ul>
            </div>

            <router-link v-else to="/login" class="login-link">
                Accedi / Registrati
            </router-link>

        </header>
    `
};