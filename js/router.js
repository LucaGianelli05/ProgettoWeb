import Home from './views/Home.js';
import Login from './views/Login.js';
import Esplora from './views/Esplora.js';
import DettaglioViaggio from './views/DettaglioViaggio.js';
import CreaViaggio from './views/CreaViaggio.js';
import IMieiViaggi from './views/ImieiViaggi.js';
import Profilo from './views/Profilo.js';

// Pagine amministratore
import Dashboard from './admin/Dashboard.js';
import Utenti from './admin/Utenti.js';
import Viaggi from './admin/Viaggi.js';
import Segnalazioni from './admin/Segnalazioni.js';

import { auth, ripristinaSessione } from './auth.js';

const { createRouter, createWebHashHistory } = VueRouter;

// Definizione delle rotte
const routes = [

    {
        path: '/',
        name: 'home',
        component: Home
    },

    {
        path: '/esplora',
        name: 'esplora',
        component: Esplora
    },

    {
        path: '/dettaglio-viaggio/:id',
        name: 'dettaglio-viaggio',
        component: DettaglioViaggio
    },

    {
        path: '/login',
        name: 'login',
        component: Login
    },

    // -------------------------
    // PAGINE STUDENTE
    // -------------------------

    {
        path: '/crea-viaggio',
        name: 'crea-viaggio',
        component: CreaViaggio,
        meta: {
            requiresAuth: true,
            requiresStudent: true
        }
    },

    {
        path: '/i-miei-viaggi',
        name: 'i-miei-viaggi',
        component: IMieiViaggi,
        meta: {
            requiresAuth: true,
            requiresStudent: true
        }
    },

    {
        path: '/profilo',
        name: 'profilo',
        component: Profilo,
        meta: {
            requiresAuth: true,
            requiresStudent: true
        }
    },

    // -------------------------
    // PAGINE AMMINISTRATORE
    // -------------------------

    {
        path: '/admin',
        name: 'admin-dashboard',
        component: Dashboard,
        meta: {
            requiresAdmin: true
        }
    },

    {
        path: '/admin/utenti',
        name: 'admin-utenti',
        component: Utenti,
        meta: {
            requiresAdmin: true
        }
    },

    {
        path: '/admin/viaggi',
        name: 'admin-viaggi',
        component: Viaggi,
        meta: {
            requiresAdmin: true
        }
    },

    {
        path: '/admin/segnalazioni',
        name: 'admin-segnalazioni',
        component: Segnalazioni,
        meta: {
            requiresAdmin: true
        }
    },

    // -------------------------
    // ROTTA NON TROVATA
    // -------------------------

    {
        path: '/:pathMatch(.*)*',
        redirect: '/'
    }

];

// Creazione del router
const router = createRouter({
    history: createWebHashHistory(),
    routes
});

// -------------------------
// GUARDIA DI NAVIGAZIONE
// -------------------------

router.beforeEach(async (to) => {

    const richiedeAutenticazione =
        to.meta.requiresAuth || to.meta.requiresAdmin;

    // Se la pagina è protetta, verifichiamo la sessione sul server.
    if (richiedeAutenticazione) {

        try {
            await ripristinaSessione();
        } catch (e) {
            auth.utente = null;
        }

        // Utente non autenticato
        if (!auth.utente) {
            return {
                name: 'login',
                query: { redirect: to.fullPath }
            };
        }

        // Solo gli amministratori possono accedere alle pagine admin.
        if (to.meta.requiresAdmin && auth.utente.ruolo !== 'admin') {
            return { name: 'esplora' };
        }

        // Le pagine riservate agli studenti non sono accessibili agli admin.
        if (to.meta.requiresStudent && auth.utente.ruolo !== 'studente') {
            return { name: 'admin-dashboard' };
        }
    }

    // Se un utente autenticato apre Login, lo mandiamo alla sua area.
    if (to.name === 'login' && auth.utente) {

        if (auth.utente.ruolo === 'admin') {
            return { name: 'admin-dashboard' };
        }

        return { name: 'esplora' };
    }

});

// -------------------------
// TITOLO DELLA PAGINA
// -------------------------

// Ogni pagina ha un titolo diverso (accessibilita': WCAG 2.4.2 "Titolo della pagina").
const TITOLI = {
    'home': 'Home',
    'esplora': 'Esplora i viaggi',
    'dettaglio-viaggio': 'Dettaglio viaggio',
    'login': 'Accedi o registrati',
    'crea-viaggio': 'Crea un viaggio',
    'i-miei-viaggi': 'I miei viaggi',
    'profilo': 'Il mio profilo',
    'admin-dashboard': 'Dashboard amministratore',
    'admin-utenti': 'Gestione utenti',
    'admin-viaggi': 'Gestione viaggi',
    'admin-segnalazioni': 'Gestione segnalazioni'
};

router.afterEach((to) => {
    if (TITOLI[to.name]) {
        document.title = TITOLI[to.name] + ' - UniTrip';
    } else {
        document.title = 'UniTrip';
    }
});

export default router;
