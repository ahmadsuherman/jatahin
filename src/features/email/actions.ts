"use server";
import { revalidatePath } from "next/cache";
import { managedIdSchema } from "@/features/admin/schema";
import { actionError, InputError, type ActionResult } from "@/lib/action-result";
import { emailConfig } from "@/lib/email-env";
import { emailTokenUser } from "@/lib/email-token";
import { isPublicSite, siteUrl } from "@/lib/seo";
import { validated } from "@/lib/validation";
import { createCampaign, dispatchCampaign, setEmailOptOut } from "@/server/email/campaigns";
import { buildEmail } from "@/server/email/message";
import { smtpSender, type EmailSender } from "@/server/email/transport";
import { actionAdmin } from "@/server/require-admin";
import { actionUser } from "@/server/require-user";
import { emailPreferenceSchema, emailSchema } from "./schema";

function readyConfig() {
  const config = emailConfig();
  if (!config) throw new InputError("Server email belum dikonfigurasi. Isi SMTP_HOST, SMTP_USER, dan SMTP_PASSWORD.");
  return config;
}
/** Percobaan ke admin boleh dari localhost; email ke pengguna harus memuat tautan yang bisa dibuka. */
function checkSite() {
  if (!isPublicSite) throw new InputError("SITE_URL masih localhost, jadi tautan di email tidak bisa dibuka penerima. Kirim dari situs yang sudah online.");
}
async function withSender<T>(run: (send: EmailSender) => Promise<T>) {
  const { send, close } = smtpSender(readyConfig());
  try { return await run(send); } finally { close(); }
}

async function deliver(id: string): Promise<ActionResult> {
  checkSite();
  const { accepted, waiting, problem } = await withSender((send) => dispatchCampaign(id, { send, origin: siteUrl }));
  revalidatePath("/profil/kirim-email");
  const sent = `${accepted} email terkirim.`;
  if (!waiting) return { status: "success", message: problem ? `${sent} ${problem}` : sent };
  return { status: problem ? "error" : "success", message: `${sent} ${waiting} lagi menunggu, lanjutkan dari riwayat di bawah.${problem ? ` ${problem}` : ""}` };
}

export async function sendEmailAction(_previous: ActionResult, form: FormData): Promise<ActionResult> {
  try {
    const admin = await actionAdmin();
    const { intent, requestKey, audience, userId, ...content } = validated(emailSchema, Object.fromEntries(form));
    if (intent === "uji") {
      const outcome = await withSender(async (send) => send(await buildEmail({ ...content, subject: `[Uji] ${content.subject}` }, admin, siteUrl)));
      if (outcome.status !== "accepted") throw new InputError(outcome.reason);
      return { status: "success", message: `Percobaan dikirim ke ${admin.email}. Periksa juga folder Spam.` };
    }
    // Diperiksa sebelum masuk riwayat, agar tidak ada antrean yang tidak bisa dikirim.
    checkSite();
    readyConfig();
    return await deliver(await createCampaign({ ...content, requestKey, audience, userId }));
  } catch (error) { return actionError(error); }
}

export async function resumeEmailAction(_previous: ActionResult, form: FormData): Promise<ActionResult> {
  try {
    await actionAdmin();
    return await deliver(validated(managedIdSchema, Object.fromEntries(form)).id);
  } catch (error) { return actionError(error); }
}

/** Dari tautan di email (dengan token, tanpa login) atau dari Pengaturan (akun yang sedang masuk). */
export async function emailPreferenceAction(_previous: ActionResult, form: FormData): Promise<ActionResult> {
  try {
    const { token, receive } = validated(emailPreferenceSchema, Object.fromEntries(form));
    const userId = token === undefined ? (await actionUser()).id : emailTokenUser(token);
    if (!userId) throw new InputError("Tautan ini tidak berlaku. Buka lagi dari email terbaru.");
    await setEmailOptOut(userId, receive === "false");
    revalidatePath(token === undefined ? "/profil/pengingat" : "/berhenti-email/[token]", "page");
    return { status: "success", message: receive === "true" ? "Email dari Jatahin aktif." : "Kamu tidak akan menerima email dari Jatahin lagi." };
  } catch (error) { return actionError(error); }
}
