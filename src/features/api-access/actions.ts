"use server";

import { revalidatePath } from "next/cache";
import { actionError, type ActionResult } from "@/lib/action-result";
import { validated } from "@/lib/validation";
import { actionUser } from "@/server/require-user";
import { db } from "@/server/db";
import { generateApiToken } from "@/domain/api-token";
import { createTokenSchema, revokeTokenSchema } from "./schema";

export type ApiTokenResult = ActionResult & { token?: string; prefix?: string };

export async function createApiTokenAction(input: unknown): Promise<ApiTokenResult> {
  try {
    validated(createTokenSchema, input);
    const user = await actionUser();
    const { token, hash, prefix } = generateApiToken();
    await db.user.update({
      where: { id: user.id },
      data: { apiTokenHash: hash, apiTokenPrefix: prefix, apiTokenCreatedAt: new Date() },
    });
    revalidatePath("/profil", "layout");
    return {
      status: "success",
      message: user.apiTokenHash
        ? "Token baru dibuat. Token lama sudah tidak berlaku."
        : "Token dibuat. Salin sekarang, token hanya ditampilkan sekali.",
      token,
      prefix,
    };
  } catch (error) { return actionError(error); }
}

export async function revokeApiTokenAction(input: unknown): Promise<ApiTokenResult> {
  try {
    validated(revokeTokenSchema, input);
    const user = await actionUser();
    await db.user.update({
      where: { id: user.id },
      data: { apiTokenHash: null, apiTokenPrefix: null, apiTokenCreatedAt: null },
    });
    revalidatePath("/profil", "layout");
    return { status: "success", message: "Token dicabut. Akses API langsung berhenti." };
  } catch (error) { return actionError(error); }
}
