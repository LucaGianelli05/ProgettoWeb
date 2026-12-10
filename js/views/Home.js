// Pagina iniziale: presentazione del sito e collegamenti alle sezioni principali.
export default {
    template: `
        <section class="home-page">

            <!-- PRESENTAZIONE -->

            <div class="home-hero">

                <div class="home-content">

                    <span class="home-eyebrow">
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

                        <router-link to="/esplora" class="home-button-primary">
                            Esplora i viaggi
                        </router-link>

                        <router-link to="/crea-viaggio" class="home-button-secondary">
                            Organizza un viaggio
                        </router-link>

                    </div>

                </div>

                <!-- ILLUSTRAZIONE (solo decorativa) -->

                <div class="home-visual" aria-hidden="true">

                    <svg
                        viewBox="0 0 400 320"
                        preserveAspectRatio="xMidYMid slice"
                        xmlns="http://www.w3.org/2000/svg">

                        <circle cx="300" cy="80" r="38" class="home-sun"/>

                        <path class="home-mountain-back" d="M0 230L90 120L170 210L250 100L400 240V320H0Z"/>
                        <path class="home-mountain-front" d="M0 260L120 170L230 250L320 190L400 240V320H0Z"/>

                        <g class="home-houses">
                            <path d="M70 262V232L90 216L110 232V262Z"/>
                            <path d="M115 262V222L137 204L159 222V262Z"/>
                            <path d="M164 262V236L182 222L200 236V262Z"/>
                        </g>

                        <path class="home-road" d="M0 300C90 270 170 290 250 296C320 301 360 286 400 276"/>

                    </svg>

                </div>

            </div>


            <!-- COME FUNZIONA -->

            <div class="home-steps-heading">
                <h2>Come funziona</h2>
            </div>

            <ol class="home-steps">

                <li class="home-step">
                    <span class="home-step-number">01</span>
                    <h3>Trova una meta</h3>
                    <p>Cerca tra i viaggi proposti dagli altri studenti e filtra per categoria.</p>
                </li>

                <li class="home-step">
                    <span class="home-step-number">02</span>
                    <h3>Unisciti al gruppo</h3>
                    <p>Partecipa subito o chiedi all'organizzatore di entrare nel gruppo.</p>
                </li>

                <li class="home-step">
                    <span class="home-step-number">03</span>
                    <h3>Parti insieme</h3>
                    <p>Hai già un'idea? Crea il tuo viaggio e trova chi parte con te.</p>
                </li>

            </ol>

        </section>
    `
};
