
export default {
    data() {
        return {
            modalita: 'login',
            email: '',
            password: '',
            nome: '',
            cognome: '',
            mostraPassword: false
        };
    },

    methods: {
        cambiaModalita(modalita) {
            this.modalita = modalita;
            this.mostraPassword = false;
        },

        gestisciAccesso() {
            console.log('Email:', this.email);
            alert('Accesso di prova effettuato con successo!');
            this.$router.push('/esplora');
        },

        gestisciRegistrazione() {

            console.log('Nome:', this.nome);
            console.log('Cognome:', this.cognome);
            console.log('Email:', this.email);

            alert('Registrazione di prova effettuata con successo!');

            this.$router.push('/esplora');

        }
    },

    template: `
        <section class="auth-page">

            <!-- HEADER LOGIN -->

            <header class="auth-header">

                <router-link to="/" class="auth-logo">

                    <span class="auth-logo-icon">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg">

                            <path
                                d="M12 21C12 21 19 14.5 19 9.5C19 5.634 15.866 2.5 12 2.5C8.134 2.5 5 5.634 5 9.5C5 14.5 12 21 12 21Z"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                            />

                            <circle
                                cx="12"
                                cy="9.5"
                                r="2.5"
                                stroke="currentColor"
                                stroke-width="2"
                            />

                        </svg>
                    </span>

                    <span class="auth-logo-text">
                        UNITRIP.
                    </span>

                </router-link>

                <span class="auth-badge">
                    Per studenti Unibo
                </span>

            </header>


            <!-- CONTENUTO PRINCIPALE -->

            <div class="auth-container">

                <!-- INTRODUZIONE -->

                <div class="auth-heading">

                    <span class="eyebrow">
                        NUOVE METE, NUOVE PERSONE
                    </span>

                    <h1>
                        Il prossimo viaggio<br>
                        inizia qui.
                    </h1>

                    <p>
                        Una pausa dai libri. Una nuova destinazione.
                        La compagnia giusta.
                    </p>

                </div>


                <!-- TAB ACCESSO / REGISTRAZIONE -->

                <div class="auth-tabs">

                    <button
                        type="button"
                        :class="{ active: modalita === 'login' }"
                        @click="cambiaModalita('login')">

                        Accedi

                    </button>

                    <button
                        type="button"
                        :class="{ active: modalita === 'registrazione' }"
                        @click="cambiaModalita('registrazione')">

                        Registrati

                    </button>

                </div>


                <!-- FORM ACCESSO -->

                <form
                    v-if="modalita === 'login'"
                    @submit.prevent="gestisciAccesso">

                    <!-- EMAIL -->

                    <div class="form-group">

                        <label for="email">
                            Email universitaria
                        </label>

                        <input
                            id="email"
                            type="email"
                            v-model="email"
                            placeholder="nome.cognome@studio.unibo.it"
                            autocomplete="username"
                            required
                        >

                        <small>
                            Riservato agli studenti dell'Università di Bologna.
                        </small>

                    </div>


                    <!-- PASSWORD -->

                    <div class="form-group">

                        <label for="password">
                            Password
                        </label>

                        <div class="password-container">

                            <input
                                id="password"
                                :type="mostraPassword ? 'text' : 'password'"
                                v-model="password"
                                placeholder="Inserisci la tua password"
                                autocomplete="current-password"
                                required
                            >

                            <button
                                type="button"
                                class="password-toggle"
                                @click="mostraPassword = !mostraPassword"
                                :aria-label="mostraPassword ? 'Nascondi password' : 'Mostra password'"
                                :aria-pressed="mostraPassword">

                                <svg
                                    v-if="!mostraPassword"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg">

                                    <path
                                        d="M2 12C2 12 5.5 5 12 5C18.5 5 22 12 22 12C22 12 18.5 19 12 19C5.5 19 2 12 2 12Z"
                                        stroke="currentColor"
                                        stroke-width="1.8"
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                    />

                                    <circle
                                        cx="12"
                                        cy="12"
                                        r="3"
                                        stroke="currentColor"
                                        stroke-width="1.8"
                                    />

                                </svg>

                                <svg
                                    v-else
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg">

                                    <path
                                        d="M3 3L21 21"
                                        stroke="currentColor"
                                        stroke-width="1.8"
                                        stroke-linecap="round"
                                    />

                                    <path
                                        d="M10.6 10.6C10.2 11 10 11.5 10 12C10 13.1 10.9 14 12 14C12.5 14 13 13.8 13.4 13.4"
                                        stroke="currentColor"
                                        stroke-width="1.8"
                                        stroke-linecap="round"
                                    />

                                    <path
                                        d="M9.9 5.2C10.6 5.1 11.3 5 12 5C18.5 5 22 12 22 12C22 12 20.8 14.4 18.7 16.2"
                                        stroke="currentColor"
                                        stroke-width="1.8"
                                        stroke-linecap="round"
                                    />

                                    <path
                                        d="M6.2 6.2C3.5 8 2 12 2 12C2 12 5.5 19 12 19C13.4 19 14.7 18.7 15.8 18.2"
                                        stroke="currentColor"
                                        stroke-width="1.8"
                                        stroke-linecap="round"
                                    />

                                </svg>

                            </button>

                        </div>

                    </div>


                    <!-- PULSANTE ACCESSO -->

                    <button
                        type="submit"
                        class="auth-submit">

                        Accedi

                    </button>

                </form>


                <!-- FORM REGISTRAZIONE -->

                <form
                    v-else
                    @submit.prevent="gestisciRegistrazione">

                    <!-- NOME -->

                    <div class="form-group">

                        <label for="nome">
                            Nome
                        </label>

                        <input
                            id="nome"
                            type="text"
                            v-model="nome"
                            placeholder="Inserisci il tuo nome"
                            autocomplete="given-name"
                            required
                        >

                    </div>


                    <!-- COGNOME -->

                    <div class="form-group">

                        <label for="cognome">
                            Cognome
                        </label>

                        <input
                            id="cognome"
                            type="text"
                            v-model="cognome"
                            placeholder="Inserisci il tuo cognome"
                            autocomplete="family-name"
                            required
                        >

                    </div>


                    <!-- EMAIL -->

                    <div class="form-group">

                        <label for="email-registrazione">
                            Email universitaria
                        </label>

                        <input
                            id="email-registrazione"
                            type="email"
                            v-model="email"
                            placeholder="nome.cognome@studio.unibo.it"
                            autocomplete="username"
                            required
                        >

                        <small>
                            Riservato agli studenti dell'Università di Bologna.
                        </small>

                    </div>


                    <!-- PASSWORD -->

                    <div class="form-group">

                        <label for="password-registrazione">
                            Password
                        </label>

                        <div class="password-container">

                            <input
                                id="password-registrazione"
                                :type="mostraPassword ? 'text' : 'password'"
                                v-model="password"
                                placeholder="Crea una password"
                                autocomplete="new-password"
                                minlength="8"
                                required
                            >

                            <button
                                type="button"
                                class="password-toggle"
                                @click="mostraPassword = !mostraPassword"
                                :aria-label="mostraPassword ? 'Nascondi password' : 'Mostra password'"
                                :aria-pressed="mostraPassword">

                                <svg
                                    v-if="!mostraPassword"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg">

                                    <path
                                        d="M2 12C2 12 5.5 5 12 5C18.5 5 22 12 22 12C22 12 18.5 19 12 19C5.5 19 2 12 2 12Z"
                                        stroke="currentColor"
                                        stroke-width="1.8"
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                    />

                                    <circle
                                        cx="12"
                                        cy="12"
                                        r="3"
                                        stroke="currentColor"
                                        stroke-width="1.8"
                                    />

                                </svg>

                                <svg
                                    v-else
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg">

                                    <path
                                        d="M3 3L21 21"
                                        stroke="currentColor"
                                        stroke-width="1.8"
                                        stroke-linecap="round"
                                    />

                                    <path
                                        d="M10.6 10.6C10.2 11 10 11.5 10 12C10 13.1 10.9 14 12 14C12.5 14 13 13.8 13.4 13.4"
                                        stroke="currentColor"
                                        stroke-width="1.8"
                                        stroke-linecap="round"
                                    />

                                    <path
                                        d="M9.9 5.2C10.6 5.1 11.3 5 12 5C18.5 5 22 12 22 12C22 12 20.8 14.4 18.7 16.2"
                                        stroke="currentColor"
                                        stroke-width="1.8"
                                        stroke-linecap="round"
                                    />

                                    <path
                                        d="M6.2 6.2C3.5 8 2 12 2 12C2 12 5.5 19 12 19C13.4 19 14.7 18.7 15.8 18.2"
                                        stroke="currentColor"
                                        stroke-width="1.8"
                                        stroke-linecap="round"
                                    />

                                </svg>

                            </button>

                        </div>

                        <small>
                            La password deve contenere almeno 8 caratteri.
                        </small>

                    </div>


                    <!-- PULSANTE REGISTRAZIONE -->

                    <button
                        type="submit"
                        class="auth-submit">

                        Registrati

                    </button>

                </form>

            </div>

        </section>
    `
};
