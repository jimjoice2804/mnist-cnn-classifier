import type { PredictionResponse } from "../types/prediction";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPredictionResponse(value: unknown): value is PredictionResponse {
  if (!isRecord(value)) {
    return false;
  }

  const { prediction, confidence, probabilities } = value;

  return (
    typeof prediction === "number" &&
    Number.isInteger(prediction) &&
    prediction >= 0 &&
    prediction <= 9 &&
    typeof confidence === "number" &&
    Number.isFinite(confidence) &&
    confidence >= 0 &&
    confidence <= 1 &&
    Array.isArray(probabilities) &&
    probabilities.length === 10 &&
    probabilities.every(
      (probability: unknown) =>
        typeof probability === "number" &&
        Number.isFinite(probability) &&
        probability >= 0 &&
        probability <= 1,
    )
  );
}

function getErrorMessage(data: unknown): string {
  if (isRecord(data) && typeof data.detail === "string") {
    return data.detail;
  }

  return "Prediction failed. Please try again.";
}

export async function predictDigit(file: Blob): Promise<PredictionResponse> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!apiUrl) {
    throw new Error("The prediction API URL is not configured.");
  }

  const formData = new FormData();
  const filename = file instanceof File ? file.name : "digit.png";
  formData.append("file", file, filename);

  let response: Response;

  try {
    response = await fetch(`${apiUrl}/predict`, {
      method: "POST",
      body: formData,
    });
  } catch {
    throw new Error("Unable to connect to the prediction server.");
  }

  let data: unknown;

  try {
    data = await response.json();
  } catch {
    throw new Error("The prediction server returned an invalid response.");
  }

  if (!response.ok) {
    throw new Error(getErrorMessage(data));
  }

  if (!isPredictionResponse(data)) {
    throw new Error("The prediction server returned an unexpected response.");
  }

  return data;
}
