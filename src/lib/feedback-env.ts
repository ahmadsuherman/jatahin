import { createPrivateKey } from "node:crypto";
import { z } from "zod";
import { InputError } from "./action-result";

const privateKey = z
  .string()
  .transform((value) => value.replaceAll("\\n", "\n"))
  .refine((value) => {
    try {
      const key = createPrivateKey(value);
      return (
        key.asymmetricKeyType === "rsa" &&
        (key.asymmetricKeyDetails?.modulusLength ?? 0) >= 2048
      );
    } catch {
      return false;
    }
  }, "Private key service account tidak valid.");

export const feedbackEnvSchema = z
  .object({
    GOOGLE_FEEDBACK_SPREADSHEET_ID: z
      .string()
      .trim()
      .min(1)
      .max(200)
      .regex(/^[a-zA-Z0-9_-]+$/),
    GOOGLE_FEEDBACK_SHEET_NAME: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z
        .string()
        .trim()
        .min(1)
        .max(100)
        .regex(/^[^\[\]:?*/\\\r\n\0]+$/)
        .default("Feedback"),
    ),
    GOOGLE_SERVICE_ACCOUNT_EMAIL: z
      .email()
      .refine((value) => value.endsWith(".iam.gserviceaccount.com")),
    GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY: privateKey,
  })
  .transform((value) => ({
    spreadsheetId: value.GOOGLE_FEEDBACK_SPREADSHEET_ID,
    sheetName: value.GOOGLE_FEEDBACK_SHEET_NAME,
    clientEmail: value.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    privateKey: value.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY,
  }));

export type FeedbackConfig = z.infer<typeof feedbackEnvSchema>;

export function feedbackIsConfigured(): boolean {
  return feedbackEnvSchema.safeParse(process.env).success;
}

export function getFeedbackConfig(): FeedbackConfig {
  const result = feedbackEnvSchema.safeParse(process.env);
  if (!result.success)
    throw new InputError(
      "Layanan masukan belum tersedia. Silakan coba lagi nanti.",
    );
  return result.data;
}
