import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const ai = new GoogleGenAI({});

const MAX_ATTEMPTS = 3;

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getErrorStatus(error: unknown): number {
  if (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    typeof error.status === "number"
  ) {
    return error.status;
  }

  return 500;
}

function isRetryableError(
  status: number,
  error: unknown
): boolean {
  if (status === 429) {
    const message =
      error instanceof Error ? error.message : String(error);

    // A daily quota exhaustion cannot be fixed by retrying.
    if (
      message.includes("quota") ||
      message.includes("RESOURCE_EXHAUSTED")
    ) {
      return false;
    }

    return true;
  }

  return [500, 502, 503, 504].includes(status);
}

export async function POST(request: Request) {
  try {
    const { image, mimeType } = await request.json();

    if (!image || !mimeType) {
      return NextResponse.json(
        { error: "Image and mimeType are required." },
        { status: 400 }
      );
    }

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      try {
        console.log(
          `Gemini analysis attempt ${attempt}/${MAX_ATTEMPTS}`
        );

        const result = await ai.models.generateContent({
          model: "gemini-3.8-flash",
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `
                    Analyze the provided watch image.

                    Identify these attributes:
                    - brand
                    - model
                    - reference
                    - estimatedYear
                    - movement
                    - caseMaterial
                    - caseDiameter

                    For every attribute, return an object containing:
                    - value: string or null
                    - confidence: number between 0 and 100
                    - evidence: short explanation of the visual evidence
                    - status: "identified", "uncertain", or "unknown"

                    Rules:
                    1. Do not invent information.
                    2. Use null when an attribute cannot be determined.
                    3. Clearly distinguish direct visual evidence from general knowledge.
                    4. Do not identify movement type solely based on the brand.
                    5. Do not estimate production year without specific supporting clues.
                    6. Never describe an inference as directly visible evidence.
                    7. Use "identified" when the information is clearly supported.
                    8. Use "uncertain" when there is a plausible but unconfirmed identification.
                    9. Use "unknown" when there is insufficient information.
                    10. Confidence must reflect the strength of the available evidence.

                    Return exactly this JSON structure:

                    {
                      "brand": {
                        "value": null,
                        "confidence": 0,
                        "evidence": "",
                        "status": "unknown"
                      },
                      "model": {
                        "value": null,
                        "confidence": 0,
                        "evidence": "",
                        "status": "unknown"
                      },
                      "reference": {
                        "value": null,
                        "confidence": 0,
                        "evidence": "",
                        "status": "unknown"
                      },
                      "estimatedYear": {
                        "value": null,
                        "confidence": 0,
                        "evidence": "",
                        "status": "unknown"
                      },
                      "movement": {
                        "value": null,
                        "confidence": 0,
                        "evidence": "",
                        "status": "unknown"
                      },
                      "caseMaterial": {
                        "value": null,
                        "confidence": 0,
                        "evidence": "",
                        "status": "unknown"
                      },
                      "caseDiameter": {
                        "value": null,
                        "confidence": 0,
                        "evidence": "",
                        "status": "unknown"
                      }
                    }
                  `,
                },
                {
                  inlineData: {
                    mimeType,
                    data: image,
                  },
                },
              ],
            },
          ],
          config: {
            responseMimeType: "application/json",
          },
        });

        const responseText = result.text;

        if (!responseText) {
          throw new Error("Gemini returned an empty response.");
        }

        const watchData = JSON.parse(responseText);

        console.log("Gemini analysis successful.");

        return NextResponse.json(watchData);

      } catch (error) {
        const status = getErrorStatus(error);

        console.error(
          `Gemini attempt ${attempt} failed with status ${status}:`,
          error
        );

        const canRetry =
          isRetryableError(status, error) && attempt < MAX_ATTEMPTS;

        if (!canRetry) {
          const message =
            status === 503
              ? "Gemini is temporarily unavailable. Please try again later."
              : status === 429
                ? "Gemini API quota or rate limit reached. Please try again later."
                : "Failed to analyze watch image.";

          return NextResponse.json(
            { error: message },
            { status }
          );
        }

        // Exponential backoff: 1 second, then 2 seconds.
        const waitTime = 1000 * Math.pow(2, attempt - 1);

        console.log(`Retrying Gemini in ${waitTime} ms...`);

        await delay(waitTime);
      }
    }

    return NextResponse.json(
      { error: "Gemini analysis failed after multiple attempts." },
      { status: 503 }
    );

  } catch (error) {
    console.error("Watch analysis request error:", error);

    return NextResponse.json(
      { error: "Failed to process watch analysis request." },
      { status: 500 }
    );
  }
}