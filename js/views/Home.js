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

                </div>

                <!-- VIDEO DECORATIVO -->

                <div class="home-visual" aria-hidden="true">

                    <video
                        autoplay
                        muted
                        loop
                        playsinline
                        preload="metadata"
                        tabindex="-1"
                    >
                        <source
                            src="/ProgettoWeb/videos/home-travel.mp4"
                            type="video/mp4"
                        >
                    </video>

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
                    <p>
                        Cerca tra i viaggi proposti dagli altri studenti
                        e filtra per categoria.
                    </p>
                </li>

                <li class="home-step">
                    <span class="home-step-number">02</span>
                    <h3>Unisciti al gruppo</h3>
                    <p>
                        Partecipa subito o chiedi all'organizzatore
                        di entrare nel gruppo.
                    </p>
                </li>

                <li class="home-step">
                    <span class="home-step-number">03</span>
                    <h3>Parti insieme</h3>
                    <p>
                        Hai già un'idea? Crea il tuo viaggio
                        e trova chi parte con te.
                    </p>
                </li>

            </ol>

        </section>
    `
};