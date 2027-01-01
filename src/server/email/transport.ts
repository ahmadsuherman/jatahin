import { createTransport, type Transporter } from "nodemailer";
import type { EmailConfig } from "../../lib/email-env";

export interface OutgoingEmail {
  to: { name: string; address: string };
  subject: string; html: string; text: string;
  unsubscribeUrl: string;
  attachments: { filename: string; content: Buffer; cid: string }[];
}
/**
 * rejected: alamatnya ditolak, tidak dicoba lagi. later: penyedia meminta menunggu.
 * down: login, koneksi, atau alamat pengirim bermasalah, jadi semua email berikutnya juga akan gagal.
 */
export type EmailOutcome = { status: "accepted" } | { status: "rejected" | "later" | "down"; reason: string };
export type EmailSender = (email: OutgoingEmail) => Promise<EmailOutcome>;

export function emailFailure(error: unknown): EmailOutcome {
  const { code, responseCode, command } = (typeof error === "object" && error ? error : {}) as { code?: string; responseCode?: number; command?: string };
  const suffix = responseCode ? ` (kode ${responseCode})` : "";
  if (code === "EAUTH") return { status: "down", reason: `Login SMTP ditolak${suffix}. Periksa SMTP_USER dan SMTP_PASSWORD.` };
  if (["ECONNECTION", "ESOCKET", "ETIMEDOUT", "EDNS", "ETLS", "ECONNREFUSED"].includes(code ?? ""))
    return { status: "down", reason: "Server email tidak terhubung. Periksa SMTP_HOST dan SMTP_PORT." };
  if (responseCode && responseCode >= 500) {
    if (command === "MAIL FROM") return { status: "down", reason: `Alamat pengirim ditolak${suffix}. Periksa EMAIL_FROM.` };
    return { status: "rejected", reason: `Alamat penerima ditolak${suffix}.` };
  }
  return { status: "later", reason: `Penyedia email meminta menunggu${suffix}. Biasanya karena batas kirim per jam atau per hari.` };
}

export function smtpSender(config: EmailConfig): { send: EmailSender; close: () => void } {
  // Server email di komputer sendiri (misalnya Mailpit) boleh tanpa TLS; yang lain wajib terenkripsi.
  const local = ["localhost", "127.0.0.1"].includes(config.host);
  const transport: Transporter = createTransport({
    host: config.host, port: config.port, secure: config.port === 465, requireTLS: !local, ignoreTLS: local && config.port !== 465,
    auth: { user: config.user, pass: config.password },
    pool: true, maxConnections: 2, maxMessages: 50,
    connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 15_000,
    disableFileAccess: true, disableUrlAccess: true,
  });
  return {
    close: () => transport.close(),
    async send({ unsubscribeUrl, attachments, ...email }) {
      try {
        await transport.sendMail({
          ...email, from: { name: "Jatahin", address: config.from },
          attachments: attachments.map((file) => ({ ...file, contentDisposition: "inline" as const })),
          headers: {
            "List-Unsubscribe": `<${unsubscribeUrl}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
        });
        return { status: "accepted" };
      } catch (error) { return emailFailure(error); }
    },
  };
}
