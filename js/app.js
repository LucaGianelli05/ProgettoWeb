import router from './router.js';
import { ripristinaSessione } from './auth.js';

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

// Prima di montare l'app si ripristina l'eventuale sessione: la guardia del router
// deve sapere se l'utente e' gia' autenticato al primo caricamento.
try {
    await ripristinaSessione();
} catch (e) {
    console.error(e);
}

createApp(App).use(router).mount('#app');