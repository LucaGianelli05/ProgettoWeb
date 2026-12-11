import { auth } from '../auth.js';

export default {
    data() {
        return { auth: auth };
    },

    template: `
        <footer class="bottom-nav" v-if="auth.utente">

            <router-link to="/esplora">
                <span class="nav-icon">⌕</span>
                Esplora
            </router-link>

            <router-link to="/crea-viaggio">
                <span class="nav-icon">＋</span>
                Crea
            </router-link>

            <router-link to="/i-miei-viaggi">
                <span class="nav-icon">▣</span>
                I miei viaggi
            </router-link>

            <router-link to="/profilo">
                <span class="nav-icon">♙</span>
                Profilo
            </router-link>

        </footer>
    `
};