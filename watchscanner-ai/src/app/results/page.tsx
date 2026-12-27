
"use client";

import type { Watch, WatchAttribute } from "@/types/watch";
import { useEffect, useState } from "react";

const demoWatch: Watch = {
  brand: {
    value: "Rolex",
    confidence: 99,
    evidence: "Rolex logo clearly visible on the dial.",
    status: "identified",
  },
  model: {
    value: "Submariner Date",
    confidence: 95,
    evidence: "Recognizable Submariner design.",
    status: "identified",
  },
  reference: {
    value: "126610LN",
    confidence: 85,
    evidence: "Illustrative reference number for this demo.",
    status: "identified",
  },
  estimatedYear: {
    value: "2020 - 2023",
    confidence: 80,
    evidence: "Illustrative production period.",
    status: "uncertain",
  },
  movement: {
    value: "Automatic",
    confidence: 99,
    evidence: "Illustrative specification.",
    status: "identified",
  },
  caseMaterial: {
    value: "Oystersteel",
    confidence: 99,
    evidence: "Illustrative specification.",
    status: "identified",
  },
  caseDiameter: {
    value: "41 mm",
    confidence: 99,
    evidence: "Illustrative specification.",
    status: "identified",
  },
};

function getStatusLabel(status: WatchAttribute<string>["status"]) {
  switch (status) {
    case "identified":
      return "Identified";
    case "uncertain":
      return "Uncertain";
    case "unknown":
      return "Unknown";
  }
}

function WatchProperty({
  label,
  attribute,
}: {
  label: string;
  attribute: WatchAttribute<string>;
}) {
  return (
    <div className="result-property">
      <div>
        <span>{label}</span>
        <strong>{attribute.value ?? "Unknown"}</strong>
      </div>

      <div>
        <span>{getStatusLabel(attribute.status)}</span>
        <span>{attribute.confidence}%</span>
      </div>

      <div
        className="confidence-bar"
        role="progressbar"
        aria-valuenow={attribute.confidence}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label} confidence`}
      >
        <div
          className="confidence-fill"
          style={{ width: `${attribute.confidence}%` }}
        />
      </div>

      <details>
        <summary>Evidence</summary>
        <p>{attribute.evidence}</p>
      </details>
    </div>
  );
}

export default function ResultsPage() {
  const [watch, setWatch] = useState<Watch>(demoWatch);
  const [isRealResult, setIsRealResult] = useState(false);

  useEffect(() => {
    const storedResult = sessionStorage.getItem("watchAnalysis");

    if (storedResult) {
      try {
        const parsedResult = JSON.parse(storedResult) as Watch;

        setWatch(parsedResult);
        setIsRealResult(true);
      } catch (error) {
        console.error("Could not read watch analysis:", error);
      }
    }
  }, []);

  return (
    <main className="page-container">
      <h1>Watch Identification</h1>

      <p className="subtitle">
        AI-powered watch recognition
      </p>

      <section className="result-card">
        <span className="result-label">Identified brand</span>
        <h2>{watch.brand.value ?? "Unknown"}</h2>
        <h3>{watch.model.value ?? "Unknown model"}</h3>
        <p>
          Reference: {watch.reference.value ?? "Unknown"}
        </p>
      </section>

      <section className="result-section">
        <h2>Identification details</h2>

        <WatchProperty label="Brand" attribute={watch.brand} />
        <WatchProperty label="Model" attribute={watch.model} />
        <WatchProperty label="Reference" attribute={watch.reference} />
        <WatchProperty label="Production year" attribute={watch.estimatedYear} />
        <WatchProperty label="Movement" attribute={watch.movement} />
        <WatchProperty label="Case material" attribute={watch.caseMaterial} />
        <WatchProperty label="Case diameter" attribute={watch.caseDiameter} />
      </section>

      {!isRealResult && (
        <p className="subtitle">
          Demo data only. Values have not been independently verified.
        </p>
      )}
    </main>
  );
}