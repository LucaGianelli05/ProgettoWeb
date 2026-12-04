
import router from './router.js';

import Navbar from './components/Navbar.js';
import BottomNav from './components/BottomNav.js';

const { createApp } = Vue;

const App = {
    components: {
        Navbar,
        BottomNav
    },

    template: `
        <div class="app-container">

            <!-- NAVBAR DELLE PAGINE PRINCIPALI -->
            <Navbar v-if="$route.name !== 'login'" />

            <!-- CONTENUTO DELLA PAGINA -->
            <main class="app-main">
                <router-view></router-view>
            </main>

            <!-- NAVIGAZIONE INFERIORE -->
            <BottomNav v-if="$route.name !== 'login'" />

        </div>
    `
};

createApp(App).use(router).mount('#app');
