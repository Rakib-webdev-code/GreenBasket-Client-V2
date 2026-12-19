"use client";

import { useQuery } from "@tanstack/react-query";
import { apiRequest, ApiError } from "@/lib/api-client";
import type { AuthPayload, AuthUser } from "./auth-types";

export const AUTH_QUERY_KEY = ["auth", "me"] as const;

async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const result = await apiRequest<AuthPayload>("auth/me");
    return result.data.user;
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) {
      throw error;
    }
  }

  try {
    await apiRequest<AuthPayload>("auth/refresh", {
      method: "POST",
    });

    const result = await apiRequest<AuthPayload>("auth/me");
    return result.data.user;
  } catch (error) {
    if (error instanceof ApiError && [401, 404].includes(error.status)) {
      return null;
    }

    throw error;
  }
}

export function useCurrentUser() {
  return useQuery<AuthUser | null>({
    queryKey: AUTH_QUERY_KEY,
    queryFn: fetchCurrentUser,
    staleTime: 60 * 1000,
    retry: false,
  });
}