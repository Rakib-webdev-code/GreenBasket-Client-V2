import { API_BASE_URL } from "@/lib/env";
import type { ApiResponse } from "@/types/api";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const normalizedPath = path.replace(/^\/+/, "");

  const headers = new Headers(options.headers);

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  headers.set("Accept", "application/json");

  const response = await fetch(
    `${API_BASE_URL}/${normalizedPath}`,
    {
      ...options,
      headers,
      credentials: "include",
    },
  );

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      payload &&
      typeof payload.message === "string"
        ? payload.message
        : "Something went wrong. Please try again.";

    throw new ApiError(message, response.status);
  }

  return payload as ApiResponse<T>;
}