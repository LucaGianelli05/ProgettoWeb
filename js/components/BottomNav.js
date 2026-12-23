import { auth } from '../auth.js';

export default {
    data() {
        return { auth: auth };
    },

    template: `
        <nav class="bottom-nav" aria-label="Menu principale" v-if="auth.utente">

            <router-link to="/esplora">
                <span class="nav-icon" aria-hidden="true">⌕</span>
                Esplora
            </router-link>

            <router-link to="/crea-viaggio">
                <span class="nav-icon" aria-hidden="true">＋</span>
                Crea
            </router-link>

            <router-link to="/i-miei-viaggi">
                <span class="nav-icon" aria-hidden="true">▣</span>
                I miei viaggi
            </router-link>

            <router-link to="/profilo">
                <span class="nav-icon" aria-hidden="true">♙</span>
                Profilo
            </router-link>

        </nav>
    `
};