import { login, registra, auth } from '../auth.js';

export default {
    data() {
        return {
            modalita: 'login',
            email: '',
            password: '',
            nome: '',
            cognome: '',
            accettaRegole: false,
            mostraPassword: false,
            occupato: false,
            errori: {},
            successo: ''
        };
    },

    computed: {
        isLogin() {
            return this.modalita === 'login';
        },

        // id dei testi che descrivono il campo password (letti dai lettori di schermo)
        descrizionePassword() {
            if (this.isLogin) {
                return this.errori.password ? 'password-errore' : null;
            }
            return this.errori.password ? 'password-help password-errore' : 'password-help';
        }
    },

    methods: {
        cambiaModalita(modalita) {
            this.modalita = modalita;
            this.mostraPassword = false;
            this.errori = {};
            this.successo = '';
        },

        validaForm() {
            const nuoviErrori = {};
            const emailPulita = this.email.trim();

            if (!this.isLogin) {
                if (!this.nome.trim()) nuoviErrori.nome = 'Inserisci il tuo nome.';
                if (!this.cognome.trim()) nuoviErrori.cognome = 'Inserisci il tuo cognome.';
            }

            if (!emailPulita) {
                nuoviErrori.email = "Inserisci l'email universitaria.";
            } else if (!/^[^@\s]+@studio\.unibo\.it$/i.test(emailPulita)) {
                nuoviErrori.email = 'Usa un indirizzo @studio.unibo.it.';
            }

            if (!this.password) {
                nuoviErrori.password = 'Inserisci la password.';
            } else if (this.password.length < 8) {
                nuoviErrori.password = 'La password deve contenere almeno 8 caratteri.';
            }

            if (!this.isLogin && !this.accettaRegole) {
                nuoviErrori.regole = 'Accetta le regole di condotta per continuare.';
            }

            this.errori = nuoviErrori;
            return Object.keys(nuoviErrori).length === 0;
        },

        async inviaForm() {
            if (this.occupato || !this.validaForm()) return;

            this.occupato = true;
            try {
                if (this.isLogin) {
                    await login(this.email.trim(), this.password);
                    // Se esiste una destinazione richiesta in precedenza, la rispettiamo.
                    if (this.$route.query.redirect) {
                        this.$router.push(this.$route.query.redirect);
                    } else if (auth.utente.ruolo === 'admin') {
                        // Altrimenti scegliamo la pagina in base al ruolo.
                        this.$router.push('/admin');
                    } else {
                        this.$router.push('/esplora');
                    }
                } else {
                    await registra({
                        nome: this.nome.trim(),
                        cognome: this.cognome.trim(),
                        email: this.email.trim(),
                        password: this.password,
                        accettaRegole: this.accettaRegole
                    });
                    // niente accesso automatico: si torna al form di login
                    this.cambiaModalita('login');
                    this.password = '';
                    this.successo = 'Registrazione completata. Ora accedi con le tue credenziali.';
                }
            } catch (e) {
                // errori per campo dal server (es. email gia' registrata), altrimenti messaggio generale
                if (e.campi) {
                    this.errori = e.campi;
                } else {
                    this.errori = { generale: e.message };
                }
            } finally {
                this.occupato = false;
            }
        }
    },

    template: `
        <section class="auth-page">
            <header class="auth-header">
                <router-link to="/" class="auth-logo">
                    <span class="auth-logo-icon">
                        <svg viewBox="0 0 24 24" fill="none" role="presentation" aria-hidden="true">
                            <path d="M12 21C12 21 19 14.5 19 9.5C19 5.634 15.866 2.5 12 2.5C8.134 2.5 5 5.634 5 9.5C5 14.5 12 21 12 21Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            <circle cx="12" cy="9.5" r="2.5" stroke="currentColor" stroke-width="2"/>
                        </svg>
                    </span>
                    <span class="auth-logo-text">UNITRIP.</span>
                </router-link>

                <span class="auth-badge">Per studenti Unibo</span>
            </header>

            <div class="auth-container">
                <div class="auth-heading">
                    <span class="eyebrow">NUOVE METE, NUOVE PERSONE</span>
                    <h1>Il prossimo viaggio<br>inizia qui.</h1>
                    <p>Una pausa dai libri. Una nuova destinazione. La compagnia giusta.</p>
                </div>

                <div class="auth-tabs" role="group" aria-label="Modalità di accesso">
                    <button type="button" :class="{ active: isLogin }" :aria-pressed="isLogin" @click="cambiaModalita('login')">
                        Accedi
                    </button>
                    <button type="button" :class="{ active: !isLogin }" :aria-pressed="!isLogin" @click="cambiaModalita('registrazione')">
                        Registrati
                    </button>
                </div>

                <form @submit.prevent="inviaForm" novalidate>
                    <template v-if="!isLogin">
                        <div class="form-group" style="display:flex; flex-direction:column; width:100%; max-width:100%">
                            <label for="nome">Nome</label>
                            <input
                                id="nome"
                            style="width:100%; max-width:100%; box-sizing:border-box"
                                type="text"
                                v-model="nome"
                                placeholder="Inserisci il tuo nome"
                                autocomplete="given-name"
                                :aria-describedby="errori.nome ? 'nome-errore' : null"
                                required
                            >
                            <p id="nome-errore" class="errore" role="alert" v-if="errori.nome">{{ errori.nome }}</p>
                        </div>

                        <div class="form-group" style="display:flex; flex-direction:column; width:100%; max-width:100%">
                            <label for="cognome">Cognome</label>
                            <input
                                id="cognome"
                            style="width:100%; max-width:100%; box-sizing:border-box"
                                type="text"
                                v-model="cognome"
                                placeholder="Inserisci il tuo cognome"
                                autocomplete="family-name"
                                :aria-describedby="errori.cognome ? 'cognome-errore' : null"
                                required
                            >
                            <p id="cognome-errore" class="errore" role="alert" v-if="errori.cognome">{{ errori.cognome }}</p>
                        </div>
                    </template>

                    <div class="form-group" style="display:flex; flex-direction:column; width:100%; max-width:100%">
                        <label for="email">Email universitaria</label>
                        <input
                            id="email"
                            style="width:100%; max-width:100%; box-sizing:border-box"
                            type="email"
                            v-model="email"
                            placeholder="nome.cognome@studio.unibo.it"
                            autocomplete="username"
                            :aria-describedby="errori.email ? 'email-help email-errore' : 'email-help'"
                            required
                        >
                        <small id="email-help">Riservato agli studenti dell'Università di Bologna.</small>
                        <p id="email-errore" class="errore" role="alert" v-if="errori.email">{{ errori.email }}</p>
                    </div>

                    <div class="form-group" style="display:flex; flex-direction:column; width:100%; max-width:100%">
                        <label for="password">Password</label>
                        <div class="password-container" style="width:100%; max-width:100%">
                            <input
                                id="password"
                                style="width:100%; max-width:100%; box-sizing:border-box"
                                :type="mostraPassword ? 'text' : 'password'"
                                v-model="password"
                                :placeholder="isLogin ? 'Inserisci la tua password' : 'Crea una password'"
                                :autocomplete="isLogin ? 'current-password' : 'new-password'"
                                minlength="8"
                                :aria-describedby="descrizionePassword"
                                required
                            >
                            <button
                                type="button"
                                class="password-toggle"
                                @click="mostraPassword = !mostraPassword"
                                :aria-label="mostraPassword ? 'Nascondi password' : 'Mostra password'"
                                :aria-pressed="mostraPassword">
                                <svg v-if="!mostraPassword" viewBox="0 0 24 24" fill="none" role="presentation" aria-hidden="true">
                                    <path d="M2 12C2 12 5.5 5 12 5C18.5 5 22 12 22 12C22 12 18.5 19 12 19C5.5 19 2 12 2 12Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                                    <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.8"/>
                                </svg>
                                <svg v-else viewBox="0 0 24 24" fill="none" role="presentation" aria-hidden="true">
                                    <path d="M3 3L21 21" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                                    <path d="M10.6 10.6C10.2 11 10 11.5 10 12C10 13.1 10.9 14 12 14C12.5 14 13 13.8 13.4 13.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                                    <path d="M9.9 5.2C10.6 5.1 11.3 5 12 5C18.5 5 22 12 22 12C22 12 20.8 14.4 18.7 16.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                                    <path d="M6.2 6.2C3.5 8 2 12 2 12C2 12 5.5 19 12 19C13.4 19 14.7 18.7 15.8 18.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                                </svg>
                            </button>
                        </div>
                        <small id="password-help" v-if="!isLogin">La password deve contenere almeno 8 caratteri.</small>
                        <p id="password-errore" class="errore" role="alert" v-if="errori.password">{{ errori.password }}</p>
                    </div>

                    <div class="form-group" v-if="!isLogin">
                        <label class="checkbox-label">
                            <input type="checkbox" v-model="accettaRegole" :aria-describedby="errori.regole ? 'regole-errore' : null" required>
                            <span>Accetto le regole di condotta di UniTrip</span>
                        </label>
                        <p id="regole-errore" class="errore" role="alert" v-if="errori.regole">{{ errori.regole }}</p>
                    </div>

                    <div role="status" style="display:flex; flex-direction:column; width:100%; max-width:100%">
                        <p class="successo form-group" v-if="successo">{{ successo }}</p>
                    </div>
                    <div role="alert" style="display:flex; flex-direction:column; width:100%; max-width:100%">
                        <p class="errore form-group" v-if="errori.generale">{{ errori.generale }}</p>
                    </div>

                    <button type="submit" class="auth-submit" :disabled="occupato">
                        {{ isLogin ? 'Accedi' : 'Registrati' }}
                    </button>
                </form>
            </div>
        </section>
    `
};