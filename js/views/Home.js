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

                <button
                    type="button"
                    class="home-visual"
                    :aria-label="inPausa ? 'Riproduci il video' : 'Metti in pausa il video'"
                    @click="alternaVideo"
                >

                    <video
                        ref="video"
                        muted
                        loop
                        playsinline
                        disablepictureinpicture
                        preload="metadata"
                        aria-hidden="true"
                        tabindex="-1"
                        @play="inPausa = false"
                        @pause="inPausa = true"
                    >
                        <source
                            src="/ProgettoWeb/videos/home-travel.mp4"
                            type="video/mp4"
                        >
                    </video>

                    <span v-if="inPausa" class="video-play" aria-hidden="true">&#9654;</span>

                </button>

            </div>

            <!-- COME FUNZIONA -->

            <div class="home-steps-heading">
                <h2>Come funziona</h2>
            </div>

            <ol class="home-steps" role="list">

                <li class="home-step">
                    <span class="home-step-number" aria-hidden="true">01</span>
                    <h3>Trova una meta</h3>
                    <p>
                        Cerca tra i viaggi proposti dagli altri studenti
                        e filtra per categoria.
                    </p>
                </li>

                <li class="home-step">
                    <span class="home-step-number" aria-hidden="true">02</span>
                    <h3>Unisciti al gruppo</h3>
                    <p>
                        Partecipa subito o chiedi all'organizzatore
                        di entrare nel gruppo.
                    </p>
                </li>

                <li class="home-step">
                    <span class="home-step-number" aria-hidden="true">03</span>
                    <h3>Parti insieme</h3>
                    <p>
                        Hai già un'idea? Crea il tuo viaggio
                        e trova chi parte con te.
                    </p>
                </li>

            </ol>

        </section>
    `,

    data() {
        return { inPausa: true };
    },

    mounted() {
        // Il video parte da solo solo se l'utente non ha chiesto meno movimento.
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            this.$refs.video.play().catch(() => {});
        }
    },

    methods: {
        alternaVideo() {
            const video = this.$refs.video;
            if (video.paused) {
                video.play();
            } else {
                video.pause();
            }
        }
    }
};