import Login from './views/Login.js';
import Esplora from './views/Esplora.js';
import DettaglioViaggio from './views/DettaglioViaggio.js';
import CreaViaggio from './views/CreaViaggio.js';
import IMieiViaggi from './views/ImieiViaggi.js';
import Profilo from './views/Profilo.js';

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
        component: CreaViaggio
    },

    {
        path: '/i-miei-viaggi',
        name: 'i-miei-viaggi',
        component: IMieiViaggi
    },

    {
        path: '/profilo',
        name: 'profilo',
        component: Profilo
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

export default router;
