import { z } from "zod";
import { amountSchema, idSchema, integerSchema } from "../../lib/validation";
export const targetSchema = z.object({
  id: idSchema,
  version: integerSchema,
  operation: z.enum(["pay", "unpay", "edit"]),
  actualAmount: amountSchema,
});
