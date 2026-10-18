import { z } from "zod";

export const createTokenSchema = z.strictObject({ intent: z.literal("create") });
export const revokeTokenSchema = z.strictObject({ intent: z.literal("revoke") });
