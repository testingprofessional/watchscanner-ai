import Header from "@/components/Header";
import ScanButton from "@/components/ScanButton";

export default function Home() {
  return (
    <main>
      <Header />

      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">
            DISCOVER YOUR WATCH
          </span>

          <h1>
            Every watch has
            <br />
            <span>a story.</span>
          </h1>

          <p>
            Scan any watch with your smartphone
            and discover its identity, history,
            specifications and estimated market value.
          </p>

          <ScanButton />

          <div className="hero-note">
            No photo required. Just scan.
          </div>
        </div>

        <div className="hero-decoration">
          <div className="watch-symbol">⌚</div>
          <div className="decoration-circle" />
        </div>
      </section>

      <section className="features">
        <h2>Discover everything about your watch</h2>

        <div className="feature-grid">
          <article className="feature-card">
            <span>◉</span>
            <h3>AI Recognition</h3>
            <p>
              Identify the brand, model and reference
              using AI image recognition.
            </p>
          </article>

          <article className="feature-card">
            <span>◷</span>
            <h3>Watch History</h3>
            <p>
              Discover the estimated production year
              and technical specifications.
            </p>
          </article>

          <article className="feature-card">
            <span>€</span>
            <h3>Market Value</h3>
            <p>
              Explore original retail prices and
              estimated current market values.
            </p>
          </article>
        </div>
      </section>

      <footer>
        WatchScanner AI © 2026
      </footer>
    </main>
  );
}