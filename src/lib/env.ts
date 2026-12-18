import { z } from "zod";

const clientEnvSchema = z.object({
  apiUrl: z.string().url(),
});

const parsedEnv = clientEnvSchema.safeParse({
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000",
});

if (!parsedEnv.success) {
  throw new Error("Invalid client environment configuration.");
}

export const clientEnv = parsedEnv.data;

export const API_BASE_URL =
  `${clientEnv.apiUrl.replace(/\/+$/, "")}/api/v1`;