import { z } from "zod";

const clientEnvSchema = z.object({
  apiUrl: z.string().url(),
  googleClientId: z.string().min(1).optional(),
});

const parsedEnv = clientEnvSchema.safeParse({
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000",
  googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || undefined,
});

if (!parsedEnv.success) {
  throw new Error("Invalid client environment configuration.");
}

export const clientEnv = parsedEnv.data;

export const API_BASE_URL =
  `${clientEnv.apiUrl.replace(/\/+$/, "")}/api/v1`;