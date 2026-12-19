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

/** GET from the Go API. Returns null for 404; throws ApiError for anything else. */
export async function apiGet<T>(path: string): Promise<T | null> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/v1${path}`, { headers: { Accept: "application/json" } });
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
