import { createAuthClient } from "better-auth/react";

// Requests stay on this origin and are proxied to the API (see next.config.ts).
export const authClient = createAuthClient({
  baseURL:
    typeof window === "undefined"
      ? "http://localhost:3000/api/v1/auth"
      : `${window.location.origin}/api/v1/auth`,
});

type AuthResult = { error: { message?: string } | null };

// Better Auth returns errors instead of throwing; React Query expects a throw.
export async function unwrap<T extends AuthResult>(request: Promise<T>): Promise<T> {
  const result = await request;
  if (result.error) {
    throw new Error(result.error.message || "Something went wrong. Please try again.");
  }
  return result;
}
