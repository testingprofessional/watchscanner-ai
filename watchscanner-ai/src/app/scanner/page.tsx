import Link from "next/link";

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

        <div className="camera-container">
          <div className="camera-placeholder">
            <div className="scan-frame">
              <span className="corner top-left" />
              <span className="corner top-right" />
              <span className="corner bottom-left" />
              <span className="corner bottom-right" />

              <span className="camera-icon">⌚</span>

              <span className="camera-message">
                CAMERA PREVIEW
              </span>
            </div>
          </div>

          <div className="camera-status">
            <span className="status-dot" />
            Waiting for camera
          </div>
        </div>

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