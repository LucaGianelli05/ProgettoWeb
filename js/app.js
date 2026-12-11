import router from './router.js';
import { ripristinaSessione } from './auth.js';

import Navbar from './components/Navbar.js';
import BottomNav from './components/BottomNav.js';

import AdminNavbar from './components/AdminNavbar.js';
import AdminBottomNav from './components/AdminBottomNav.js';


const { createApp } = Vue;

const App = {
    components: {
        Navbar,
        BottomNav,
        AdminNavbar,
        AdminBottomNav
    },

    computed: {
        // Verifica se la pagina corrente appartiene all'area amministratore.
        isAdminRoute() {
            return this.$route.meta.requiresAdmin === true;
        },

        // Le pagine pubbliche e quelle studente utilizzano la navigazione standard.
        mostraNavigazioneStudente() {
            return this.$route.name !== 'login' && !this.isAdminRoute;
        }
    },

    template: `
        <div class="app-container">

            <!-- NAVIGAZIONE STUDENTE -->
            <Navbar v-if="mostraNavigazioneStudente" />

            <!-- NAVIGAZIONE AMMINISTRATORE -->
            <AdminNavbar v-if="isAdminRoute" />
            <AdminBottomNav v-if="isAdminRoute" />

            <!-- CONTENUTO PRINCIPALE -->
            <main
                class="app-main"
                :class="{ 'admin-main': isAdminRoute }"
            >
                <router-view></router-view>
            </main>

            <!-- NAVIGAZIONE INFERIORE STUDENTE -->
            <BottomNav v-if="mostraNavigazioneStudente" />

        </div>
    `
};

// Ripristino della sessione prima di montare l'applicazione.
try {
    await ripristinaSessione();
} catch (e) {
    console.error('Errore nel ripristino della sessione:', e);
}

createApp(App).use(router).mount('#app');
