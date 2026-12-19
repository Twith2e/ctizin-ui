import type { ApiEnvelope } from "./types";

// Server-side base URL. The browser uses the /api/v1 rewrite instead.
const API_URL = process.env.API_URL ?? "http://localhost:8080";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

// A free host puts the API to sleep when idle and takes about a minute to wake
// it, so no page should wait that long. After this the visitor sees a "waking up" note.
const REQUEST_TIMEOUT_MS = 10_000;

/** GET from the Go API. Returns null for 404; throws ApiError for anything else (503 when it cannot be reached in time). */
export async function apiGet<T>(path: string): Promise<T | null> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/v1${path}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new ApiError("The Civora API is not reachable.", 503);
  }
  if (res.status === 404) return null;

  const body = (await res.json().catch(() => null)) as ApiEnvelope<T> | null;
  if (!res.ok || !body || body.status !== "success" || body.data === undefined) {
    throw new ApiError(body?.error?.message ?? `API returned ${res.status}`, res.status);
  }
  return body.data;
}

/**
 * True when the API answers its health check. Used to fail a build early with a
 * clear reason. It waits up to 90 seconds because a sleeping free host holds
 * the request until it has woken; a refused connection still fails at once.
 */
export async function apiReachable(): Promise<boolean> {
  try {
    const res = await fetch(`${API_URL}/health`, { signal: AbortSignal.timeout(90_000) });
    return res.ok;
  } catch {
    return false;
  }
}

export const API_BASE = API_URL;
