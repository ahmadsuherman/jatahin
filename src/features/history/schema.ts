import { z } from "zod";
import { idSchema } from "../../lib/validation";

export const reportFilterSchema = z.discriminatedUnion("view", [
  z.object({ view: z.literal("all"), period: z.array(idSchema).length(0) }),
  z.object({
    view: z.literal("selected"),
    period: z.array(idSchema).min(1).max(100)
      .refine((ids) => new Set(ids).size === ids.length),
  }),
]);

export type ReportFilter = z.infer<typeof reportFilterSchema>;

export function parseReportFilter(params: Record<string, string | string[] | undefined>) {
  const period = params.period === undefined ? []
    : typeof params.period === "string" ? [params.period] : params.period;
  return reportFilterSchema.safeParse({ view: params.view ?? "all", period });
}
