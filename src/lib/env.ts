import { z } from "zod";

const clientEnvSchema = z.object({
  apiUrl: z.string().url(),
  googleClientId: z.string().min(1).optional(),
  deliveryFeeBdt: z.number().min(0).default(60),
  freeDeliveryThresholdBdt: z.number().min(0).default(1500),
});

const parsedEnv = clientEnvSchema.safeParse({
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000",
  googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || undefined,
  deliveryFeeBdt: Number(process.env.NEXT_PUBLIC_DELIVERY_FEE_BDT ?? 60),
  freeDeliveryThresholdBdt: Number(process.env.NEXT_PUBLIC_FREE_DELIVERY_THRESHOLD_BDT ?? 1500),
});

if (!parsedEnv.success) {
  throw new Error("Invalid client environment configuration.");
}

export const clientEnv = parsedEnv.data;

// Requests go through the Next.js rewrite in next.config.ts.
export const API_BASE_URL = "/api/v1";
