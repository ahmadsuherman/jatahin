import { z } from "zod";
import { idSchema } from "@/lib/validation";

export const managedIdSchema = z.object({ id: idSchema }).strict();
export const managedToggleSchema = z.object({ id: idSchema, published: z.enum(["true", "false"]) }).strict();
