import { auth, logout } from '../auth.js';

export default {
    data() {
        return {
            vociMenu: [
                {
                    nome: 'Dashboard',
                    icona: '⌂',
                    rotta: '/admin'
                },
                {
                    nome: 'Utenti',
                    icona: '♙',
                    rotta: '/admin/utenti'
                },
                {
                    nome: 'Viaggi',
                    icona: '✈',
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

    computed: {
        utente() {
            return auth.utente;
        },

        nomeAdmin() {
            if (!this.utente) return 'Amministratore';

            return `${this.utente.nome} ${this.utente.cognome}`;
        },

        inizialiAdmin() {
            if (!this.utente) return 'A';

            return (
                (this.utente.nome?.charAt(0) || '') +
                (this.utente.cognome?.charAt(0) || '')
            ).toUpperCase();
        }
    },

    methods: {
        async esci() {
            try {
                await logout();
                this.$router.push('/login');
            } catch (errore) {
                console.error('Errore durante il logout:', errore);
                alert('Non è stato possibile effettuare il logout. Riprova.');
            }
        }
    },

    template: `
        <div class="admin-navigation">

            <!-- HEADER VISIBILE SOLO SU MOBILE -->
            <header class="admin-mobile-header">
                <router-link to="/admin" class="admin-logo">
                    <span class="admin-logo-symbol">◈</span>
                    <span>UniTrip</span>
                </router-link>

                <span class="admin-mobile-badge">Admin</span>

                <div class="admin-mobile-avatar">
                    {{ inizialiAdmin }}
                </div>
            </header>

            <!-- SIDEBAR DESKTOP -->
            <aside class="admin-sidebar">

                <div class="admin-sidebar-header">
                    <router-link to="/admin" class="admin-logo">
                        <span class="admin-logo-symbol">◈</span>
                        <span>UniTrip</span>
                    </router-link>

                    <span class="admin-area-label">ADMINISTRATION</span>
                </div>

                <div class="admin-sidebar-content">

                    <span class="admin-menu-heading">MENU PRINCIPALE</span>

                    <nav class="admin-menu">
                        <router-link
                            v-for="voce in vociMenu"
                            :key="voce.rotta"
                            :to="voce.rotta"
                            class="admin-menu-link"
                            :class="{ 'admin-menu-link-active': $route.path === voce.rotta }"
                        >
                            <span class="admin-menu-icon">{{ voce.icona }}</span>
                            <span>{{ voce.nome }}</span>
                        </router-link>
                    </nav>

                </div>

                <div class="admin-sidebar-footer">

                    <div class="admin-profile">
                        <div class="admin-avatar">
                            {{ inizialiAdmin }}
                        </div>

                        <div class="admin-profile-info">
                            <span class="admin-profile-name">{{ nomeAdmin }}</span>
                            <span class="admin-profile-role">Amministratore</span>
                        </div>
                    </div>

                    <button class="admin-logout" @click="esci">
                        <span class="admin-logout-icon">↪</span>
                        <span>Esci dall'account</span>
                    </button>

                </div>

            </aside>

        </div>
    `
};
