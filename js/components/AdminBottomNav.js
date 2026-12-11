export default {
    data() {
        return {
            vociMenu: [
                {
                    nome: 'Dashboard',
                    icona: '◉',
                    rotta: '/admin'
                },
                {
                    nome: 'Utenti',
                    icona: '♙',
                    rotta: '/admin/utenti'
                },
                {
                    nome: 'Viaggi',
                    icona: '▣',
                    rotta: '/admin/viaggi'
                },
                {
                    nome: 'Segnalazioni',
                    icona: '⚑',
                    rotta: '/admin/segnalazioni'
                }
            ]
        };
    },

    template: `
        <nav class="admin-bottom-nav">

            <router-link
                v-for="voce in vociMenu"
                :key="voce.rotta"
                :to="voce.rotta"
                class="admin-bottom-link"
                :class="{ 'admin-bottom-link-active': $route.path === voce.rotta }"
            >
                <span class="admin-bottom-icon">{{ voce.icona }}</span>
                <span class="admin-bottom-label">{{ voce.nome }}</span>
            </router-link>

        </nav>
    `
};
