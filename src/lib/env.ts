import { z } from "zod";
const schema = z.object({
  DATABASE_URL: z.string().startsWith("mysql://"),
  AUTH_SECRET: z.string().min(32),
  AUTH_GOOGLE_ID: z.string().min(1),
  AUTH_GOOGLE_SECRET: z.string().min(1),
});
export function authIsConfigured(): boolean {
  return schema.safeParse(process.env).success;
}
export function receiptScanIsConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}
