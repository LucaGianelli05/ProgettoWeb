import { auth } from '../auth.js';

export default {
    data() {
        return { auth: auth };
    },

    computed: {
        // Iniziali dell'utente loggato, es. "MR"
        iniziali() {
            return (this.auth.utente.nome.charAt(0) + this.auth.utente.cognome.charAt(0)).toUpperCase();
        }
    },

    template: `
        <header class="navbar">

            <router-link to="/" class="logo">
                <span class="logo-icon">◈</span>
                UNITRIP.
            </router-link>

            <nav class="navbar-links">

                <router-link to="/esplora">
                    Esplora viaggi
                </router-link>

                <router-link to="/crea-viaggio">
                    Crea viaggio
                </router-link>

                <router-link to="/i-miei-viaggi">
                    I miei viaggi
                </router-link>

            </nav>

            <!-- PROFILO: solo se l'utente ha fatto il login -->
            <router-link
                v-if="auth.utente"
                to="/profilo"
                class="profile-link"
                aria-label="Il mio profilo">
                {{ iniziali }}
            </router-link>

            <!-- ACCEDI / REGISTRATI SOLO PER I VISITATORI -->
            <router-link
                v-else
                to="/login"
                class="login-link">
                Accedi / Registrati
            </router-link>

        </header>
    `
};
