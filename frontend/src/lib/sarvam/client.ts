import "next/dist/compiled/server-only";

const SARVAM_BASE_URL = "https://api.sarvam.ai";
const REQUEST_TIMEOUT_MS = 15_000;

export class SarvamApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly retryable = false,
  ) {
    super(message);
    this.name = "SarvamApiError";
  }
}

function providerError(status: number): SarvamApiError {
  if (status === 402) {
    return new SarvamApiError("Sarvam is temporarily unavailable for this account.", 502);
  }
  if (status === 401 || status === 403) {
    return new SarvamApiError("Sarvam could not authorize this request. Check the server API key.", 502);
  }
  if (status === 404) {
    return new SarvamApiError("Sarvam could not find the configured model.", 502);
  }
  if (status === 429 || status === 503) {
    return new SarvamApiError("Sarvam is busy right now. Please try again shortly.", 503, true);
  }
  return new SarvamApiError("Sarvam could not complete this request. Please try again.", 502);
}

async function requestOnce(
  endpoint: "/v2/chat/completions",
  init: RequestInit,
  apiKey: string,
): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  headers.set("api-subscription-key", apiKey);

  try {
    const response = await fetch(`${SARVAM_BASE_URL}${endpoint}`, {
      ...init,
      headers,
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      throw providerError(response.status);
    }

    return response;
  } catch (error) {
    if (error instanceof SarvamApiError) {
      throw error;
    }
    if (error instanceof Error && error.name === "AbortError") {
      throw new SarvamApiError("Sarvam took too long to respond. Please try again.", 504);
    }
    throw new SarvamApiError("Could not connect to Sarvam. Check the server connection and retry.", 502);
  } finally {
    clearTimeout(timeout);
  }
}

export async function sarvamFetch(
  endpoint: "/v2/chat/completions",
  init: RequestInit,
): Promise<Response> {
  const apiKey = process.env.SARVAM_API_KEY?.trim();
  if (!apiKey) {
    throw new SarvamApiError("Sarvam is not configured on the server.", 503);
  }

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await requestOnce(endpoint, init, apiKey);
    } catch (error) {
      if (!(error instanceof SarvamApiError) || !error.retryable || attempt === 1) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }

  throw new SarvamApiError("Sarvam could not complete this request. Please try again.", 502);
}
