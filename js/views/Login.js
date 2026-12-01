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
        },

        gestisciAccesso() {
            console.log('Email:', this.email);
            console.log('Password:', this.password);

            alert('Accesso di prova effettuato!');
        },

        gestisciRegistrazione() {
            console.log('Nome:', this.nome);
            console.log('Cognome:', this.cognome);
            console.log('Email:', this.email);
            console.log('Password:', this.password);

            alert('Registrazione di prova effettuata!');
        }
    },

    template: `
        <section class="auth-page">

            <div class="auth-container">

                <div class="auth-heading">
                    <span class="eyebrow">NUOVE METE, NUOVE PERSONE</span>

                    <h1>
                        Il prossimo viaggio<br>
                        inizia qui.
                    </h1>

                    <p>
                        Una piattaforma per studenti che vogliono
                        viaggiare, conoscere nuove persone e
                        condividere nuove esperienze.
                    </p>
                </div>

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

                    <div class="form-group">

                        <label for="email">Email universitaria</label>

                        <input
                            id="email"
                            type="email"
                            v-model="email"
                            placeholder="nome.cognome@studio.unibo.it"
                            required
                        >

                        <small>
                            Utilizza il tuo indirizzo email universitario.
                        </small>

                    </div>

                    <div class="form-group">

                        <label for="password">Password</label>

                        <div class="password-container">

                            <input
                                id="password"
                                :type="mostraPassword ? 'text' : 'password'"
                                v-model="password"
                                placeholder="Inserisci la tua password"
                                required
                            >

                            <button
                                type="button"
                                class="password-toggle"
                                @click="mostraPassword = !mostraPassword">
                                {{ mostraPassword ? 'Nascondi' : 'Mostra' }}
                            </button>

                        </div>

                    </div>

                    <button type="submit" class="auth-submit">
                        Accedi
                    </button>

                </form>

                <!-- FORM REGISTRAZIONE -->

                <form
                    v-else
                    @submit.prevent="gestisciRegistrazione">

                    <div class="form-group">

                        <label for="nome">Nome</label>

                        <input
                            id="nome"
                            type="text"
                            v-model="nome"
                            placeholder="Inserisci il tuo nome"
                            required
                        >

                    </div>

                    <div class="form-group">

                        <label for="cognome">Cognome</label>

                        <input
                            id="cognome"
                            type="text"
                            v-model="cognome"
                            placeholder="Inserisci il tuo cognome"
                            required
                        >

                    </div>

                    <div class="form-group">

                        <label for="email-registrazione">
                            Email universitaria
                        </label>

                        <input
                            id="email-registrazione"
                            type="email"
                            v-model="email"
                            placeholder="nome.cognome@studio.unibo.it"
                            required
                        >

                    </div>

                    <div class="form-group">

                        <label for="password-registrazione">
                            Password
                        </label>

                        <input
                            id="password-registrazione"
                            type="password"
                            v-model="password"
                            placeholder="Crea una password"
                            minlength="8"
                            required
                        >

                    </div>

                    <button type="submit" class="auth-submit">
                        Registrati
                    </button>

                </form>

            </div>

        </section>
    `
};
