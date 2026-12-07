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

            <!-- PROFILO -->
            <router-link
                v-if="$route.path === '/esplora' || $route.name === 'profilo'"
                to="/profilo"
                class="profile-link"
                aria-label="Il mio profilo">
                S
            </router-link>

            <!-- ACCEDI / REGISTRATI SOLO NELLA HOME -->
            <router-link
                v-if="$route.path === '/'"
                to="/login"
                class="login-link">
                Accedi / Registrati
            </router-link>

        </header>
    `
};
