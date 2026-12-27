
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const ai = new GoogleGenAI({});

export async function POST(request: Request) {
  try {
    const { image, mimeType } = await request.json();

    if (!image || !mimeType) {
      return NextResponse.json(
        { error: "Image and mimeType are required." },
        { status: 400 }
      );
    }

    const result = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `
                You are an expert watch identification assistant.

                Analyze the provided watch image.

                Identify these properties:
                - Brand
                - Model
                - Reference number
                - Estimated production year
                - Movement type
                - Case material
                - Case diameter

                For EACH property, return an object containing:

                - value: The identified value, or null if unknown.
                - confidence: An integer from 0 to 100.
                - evidence: A short explanation of the visual evidence.
                - status: One of "identified", "uncertain", or "unknown".

                IMPORTANT RULES:

                1. Only use information that can be established from the image.
                2. Never invent a brand, model, reference number or specification.
                3. Do not assume that visually similar watches are the same model.
                4. Use "unknown" when there is insufficient visual evidence.
                5. Use "uncertain" when there are plausible indications but no reliable identification.
                6. If status is "unknown", value must be null and confidence must be 0.
                7. If status is "identified", confidence should generally be at least 85.
                8. Evidence must explain what supports the identification.
                9. Return valid JSON only, without Markdown formatting.
                10. Clearly distinguish direct visual evidence from general brand knowledge.
                11. Do not identify a movement type solely based on the brand or typical specifications.
                12. Do not estimate a production year unless there are specific visual clues supporting it.
                13. Never describe an inference as something directly visible in the image.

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

    return NextResponse.json(watchData);
  } catch (error) {
    console.error("Watch analysis error:", error);

    return NextResponse.json(
      { error: "Failed to analyze watch image." },
      { status: 500 }
    );
  }
}
