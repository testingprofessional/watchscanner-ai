import Link from "next/link";
import CameraScanner from "@/components/CameraScanner";

export default function ScannerPage() {
  return (
    <main className="scanner-page">
      <header className="scanner-header">
        <Link href="/" className="back-link">
          ← Terug
        </Link>

        <span className="scanner-title">
          WATCHSCANNER AI
        </span>
      </header>

      <section className="scanner-content">
        <span className="eyebrow">
          AI WATCH IDENTIFICATION
        </span>

        <h1>Scan your watch</h1>

        <p className="scanner-description">
          Point your camera at a watch.
          Keep it centered inside the scanning area.
        </p>

        <CameraScanner />

        <div className="scanner-instructions">
          <h3>For the best results</h3>

          <ul>
            <li>Make sure the watch is clearly visible.</li>
            <li>Use sufficient lighting.</li>
            <li>Keep the watch centered.</li>
            <li>Avoid reflections on the glass.</li>
          </ul>
        </div>

        <Link href="/results" className="scan-button">
          <span>◎</span>
          Simulate watch scan
          <span>→</span>
        </Link>

        <span className="demo-label">
          DEMO MODE – CAMERA NOT CONNECTED
        </span>
      </section>
    </main>
  );
}