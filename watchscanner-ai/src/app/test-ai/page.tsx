
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Watch } from "@/types/watch";

export default function TestAIPage() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<Watch | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const analyzeWatch = async () => {
    if (!file) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const reader = new FileReader();

      const imageData = await new Promise<string>(
        (resolve, reject) => {
          reader.onload = () => {
            const dataUrl = reader.result as string;
            resolve(dataUrl.split(",")[1]);
          };

          reader.onerror = reject;
          reader.readAsDataURL(file);
        }
      );

      const response = await fetch("/api/analyze-watch", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: imageData,
          mimeType: file.type,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Analysis failed");
      }

      const watchData = data as Watch;

        sessionStorage.setItem(
        "watchAnalysis",
        JSON.stringify(watchData)
        );

        setResult(watchData);

        router.push("/results");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unexpected error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-container">
      <h1>Gemini Watch Recognition</h1>

      <p>
        Upload a watch image to test Gemini Vision.
      </p>

      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => {
          setFile(event.target.files?.[0] ?? null);
          setResult(null);
          setError("");
        }}
      />

      {file && (
        <p>Selected: {file.name}</p>
      )}

      <button
        onClick={analyzeWatch}
        disabled={!file || loading}
        className="scan-button"
      >
        {loading ? "Analyzing..." : "Analyze watch"}
      </button>

      {error && (
        <p role="alert" style={{ color: "red" }}>
          {error}
        </p>
      )}

      {result && (
        <section>
          <h2>Gemini result</h2>

          <pre
            style={{
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
              padding: "16px",
              background: "#222",
              borderRadius: "8px",
            }}
          >
            {JSON.stringify(result, null, 2)}
          </pre>
        </section>
      )}
    </main>
  );
}
