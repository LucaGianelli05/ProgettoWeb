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
        <div>

            <Navbar />

            <main>
                <router-view></router-view>
            </main>

            <BottomNav />

        </div>
    `
};

createApp(App).use(router).mount('#app');
