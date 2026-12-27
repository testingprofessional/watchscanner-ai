import Link from "next/link";
import type { Watch } from "@/types/watch";

const demoWatch: Watch = {
  brand: "Rolex",
  model: "Submariner Date",
  reference: "126610LN",
  estimatedYear: "2020 - 2023",
  movement: "Automatic",
  caseMaterial: "Oystersteel",
  diameter: "41 mm",
  originalPrice: "€ 10.000 - € 11.000",
  estimatedMarketValue: "€ 11.000 - € 14.000",
  confidence: 87,
};

export default function ResultsPage() {
  return (
    <main className="results-page">
      <header className="scanner-header">
        <Link href="/scanner" className="back-link">
          ← Back to scanner
        </Link>

        <span className="scanner-title">
          WATCHSCANNER AI
        </span>
      </header>

      <section className="results-content">
        <span className="eyebrow">
          IDENTIFICATION COMPLETE
        </span>

        <h1>Watch identified</h1>

        <p className="results-description">
          Here is what we discovered about your watch.
        </p>

        <div className="watch-result-card">
          <div className="watch-result-image">
            <span>⌚</span>
          </div>

          <div className="watch-result-details">
            <span className="eyebrow">
              {demoWatch.brand}
            </span>

            <h2>{demoWatch.model}</h2>

            <p>Reference: {demoWatch.reference}</p>
          </div>
        </div>

        <div className="confidence-card">
          <div className="confidence-header">
            <span>AI recognition confidence</span>
            <strong>{demoWatch.confidence}%</strong>
          </div>

          <div className="confidence-bar">
            <div
              className="confidence-progress"
              style={{ width: `${demoWatch.confidence}%` }}
            />
          </div>
        </div>

        <div className="price-grid">
          <article className="price-card">
            <span>ORIGINAL RETAIL PRICE</span>
            <strong>{demoWatch.originalPrice}</strong>
          </article>

          <article className="price-card highlight">
            <span>ESTIMATED MARKET VALUE</span>
            <strong>{demoWatch.estimatedMarketValue}</strong>
          </article>
        </div>

        <section className="specifications">
          <h3>Watch specifications</h3>

          <div className="spec-row">
            <span>Estimated production year</span>
            <strong>{demoWatch.estimatedYear}</strong>
          </div>

          <div className="spec-row">
            <span>Movement</span>
            <strong>{demoWatch.movement}</strong>
          </div>

          <div className="spec-row">
            <span>Case material</span>
            <strong>{demoWatch.caseMaterial}</strong>
          </div>

          <div className="spec-row">
            <span>Case diameter</span>
            <strong>{demoWatch.diameter}</strong>
          </div>
        </section>

        <p className="demo-disclaimer">
          DEMO DATA – These values are illustrative and
          have not been verified against market sources.
        </p>

        <Link href="/scanner" className="scan-button">
          Scan another watch →
        </Link>
      </section>
    </main>
  );
}