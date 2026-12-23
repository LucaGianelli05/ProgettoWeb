import { auth } from '../auth.js';

export default {
    data() {
        return { auth: auth };
    },

    template: `
        <nav class="bottom-nav" aria-label="Menu principale" v-if="auth.utente">

            <router-link to="/esplora">
                <svg class="nav-icon" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24"
                    fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="11" cy="11" r="7"/><path d="M16 16L21 21"/>
                </svg>
                Esplora
            </router-link>

            <router-link to="/crea-viaggio">
                <svg class="nav-icon" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24"
                    fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="9"/><path d="M12 8V16M8 12H16"/>
                </svg>
                Crea
            </router-link>

            <router-link to="/i-miei-viaggi">
                <svg class="nav-icon" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24"
                    fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4H15V7"/>
                </svg>
                I miei viaggi
            </router-link>

            <router-link to="/profilo">
                <svg class="nav-icon" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24"
                    fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="8" r="4"/><path d="M4 21C4 16.6 7.6 14 12 14S20 16.6 20 21"/>
                </svg>
                Profilo
            </router-link>

        </nav>
    `
};