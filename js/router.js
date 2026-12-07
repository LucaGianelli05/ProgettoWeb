import Login from './views/Login.js';
import Esplora from './views/Esplora.js';
import DettaglioViaggio from './views/DettaglioViaggio.js';
import CreaViaggio from './views/CreaViaggio.js';
import IMieiViaggi from './views/ImieiViaggi.js';
import Profilo from './views/Profilo.js';
import { auth } from './auth.js';

const { createRouter, createWebHashHistory } = VueRouter;

// Schermata Home
const Home = {
    template: `
        <section class="home-page">

            <div class="home-content">

                <span class="eyebrow">
                    VIAGGIA. CONDIVIDI. SCOPRI.
                </span>

                <h1>
                    Il prossimo viaggio
                    <br>
                    inizia qui.
                </h1>

                <p>
                    Trova compagni di viaggio tra gli studenti,
                    organizza nuove esperienze e scopri destinazioni
                    da vivere insieme.
                </p>

                <div class="home-actions">

                    <router-link to="/esplora">
                        Esplora i viaggi
                    </router-link>

                    <router-link to="/crea-viaggio">
                        Organizza un viaggio
                    </router-link>

                </div>

            </div>

        </section>
    `
};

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
        path: '/crea-viaggio',
        name: 'crea-viaggio',
        component: CreaViaggio,
        meta: { requiresAuth: true }
    },

    {
        path: '/i-miei-viaggi',
        name: 'i-miei-viaggi',
        component: IMieiViaggi,
        meta: { requiresAuth: true }
    },

    {
        path: '/profilo',
        name: 'profilo',
        component: Profilo,
        meta: { requiresAuth: true }
    },

    {
        path: '/login',
        name: 'login',
        component: Login
    },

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

// Guardia di navigazione: migliora l'esperienza, ma NON e' sicurezza.
// I controlli veri sono nelle API PHP (401 senza login, 403 senza permesso).
router.beforeEach((to) => {
    if (to.meta.requiresAuth && !auth.utente) {
        return { name: 'login', query: { redirect: to.fullPath } };
    }
    if (to.name === 'login' && auth.utente) {
        return '/esplora';
    }
});

export default router;