import { JWT } from "google-auth-library";
import { z } from "zod";
import { getFeedbackConfig, type FeedbackConfig } from "../../lib/feedback-env";
import { InputError } from "../../lib/action-result";
import { feedbackCategories } from "../../features/feedback/categories";
import type { FeedbackInput } from "../../features/feedback/schema";

interface FeedbackUser {
  name: string | null;
  email: string;
}
let cachedAuth: { email: string; key: string; client: JWT } | undefined;

function authClient(config: FeedbackConfig) {
  if (
    cachedAuth?.email === config.clientEmail &&
    cachedAuth.key === config.privateKey
  )
    return cachedAuth.client;
  const client = new JWT({
    email: config.clientEmail,
    key: config.privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    transporterOptions: {
      timeout: 8000,
      retry: false,
      fetchImplementation: (input, init) =>
        fetch(input, { ...init, cache: "no-store" }),
    },
  });
  cachedAuth = { email: config.clientEmail, key: config.privateKey, client };
  return client;
}

export async function appendFeedback(
  data: FeedbackInput,
  user: FeedbackUser,
): Promise<void> {
  const config = getFeedbackConfig();
  try {
    const { token } = await authClient(config).getAccessToken();
    if (!token) throw new Error("Token tidak tersedia.");
    const range = `'${config.sheetName.replaceAll("'", "''")}'!A:E`;
    const url = new URL(
      `https://sheets.googleapis.com/v4/spreadsheets/${config.spreadsheetId}/values/${encodeURIComponent(range)}:append`,
    );
    url.searchParams.set("valueInputOption", "RAW");
    url.searchParams.set("insertDataOption", "INSERT_ROWS");
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        majorDimension: "ROWS",
        values: [
          [
            new Date().toISOString(),
            feedbackCategories[data.category],
            data.message,
            user.name ?? "",
            user.email,
          ],
        ],
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      console.error(
        "Pengiriman feedback ditolak Google Sheets",
        response.status,
      );
      throw new InputError("Masukan belum terkirim. Silakan coba lagi nanti.");
    }
    const result: unknown = await response.json();
    const confirmation = z.object({
      spreadsheetId: z.literal(config.spreadsheetId),
      updates: z.object({ updatedRows: z.literal(1) }),
    });
    if (!confirmation.safeParse(result).success)
      throw new Error("Konfirmasi penyimpanan tidak valid.");
  } catch (error) {
    if (error instanceof InputError) throw error;
    console.error(
      "Pengiriman feedback gagal",
      error instanceof Error ? error.name : "UnknownError",
    );
    throw new InputError(
      "Pengiriman belum dapat dipastikan. Tunggu sebentar sebelum mencoba kembali.",
    );
  }
}
