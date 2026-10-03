import { z } from "zod";
import { idSchema } from "../../lib/validation";

export const applyRoutinesSchema = z.strictObject({ cycleId: idSchema });
