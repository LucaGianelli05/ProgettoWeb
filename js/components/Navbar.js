export default {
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

            <!-- PROFILO: VISIBILE IN ESPLORA -->
            <router-link
                v-if="$route.path === '/esplora' || $route.name === 'profilo'"
                to="/profilo"
                class="profile-link"
                aria-label="Il mio profilo">

                S

            </router-link>

            <!-- ACCESSO: NASCOSTO IN LOGIN ED ESPLORA -->
            <router-link
                v-else-if="
                $route.name !== 'login' &&
                $route.name !== 'dettaglio-viaggio' &&
                $route.name !== 'profilo' &&
                $route.path !== '/esplora'
                "
                to="/login"
                class="login-link">

                Accedi / Registrati

            </router-link>

        </header>
    `
};
