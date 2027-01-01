import { z } from "zod";

const schema = z.object({
  SMTP_HOST: z.string().trim().min(1).max(255).regex(/^[a-zA-Z0-9.-]+$/),
  SMTP_PORT: z.preprocess((value) => value || "465", z.string().regex(/^\d{1,5}$/).transform(Number).pipe(z.number().min(1).max(65535))),
  SMTP_USER: z.string().trim().min(1).max(254),
  SMTP_PASSWORD: z.string().min(1),
  EMAIL_FROM: z.preprocess((value) => value || undefined, z.email().optional()),
}).transform((env, context) => {
  const from = env.EMAIL_FROM ?? z.email().safeParse(env.SMTP_USER).data;
  if (!from) { context.addIssue({ code: "custom", message: "EMAIL_FROM wajib diisi jika SMTP_USER bukan alamat email." }); return z.NEVER; }
  return { host: env.SMTP_HOST, port: env.SMTP_PORT, user: env.SMTP_USER, password: env.SMTP_PASSWORD, from };
});
export type EmailConfig = z.infer<typeof schema>;

export function emailConfig(env: Record<string, string | undefined> = process.env): EmailConfig | null {
  return schema.safeParse(env).data ?? null;
}
