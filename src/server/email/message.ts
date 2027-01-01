import { readFile } from "node:fs/promises";
import path from "node:path";
import { renderEmail } from "../../domain/email-layout";
import { messageTemplate, personalize } from "../../domain/message-templates";
import { InputError } from "../../lib/action-result";
import { emailToken } from "../../lib/email-token";
import type { OutgoingEmail } from "./transport";

export interface EmailContent { template: string; subject: string; heading: string; body: string }

const files = new Map<string, Promise<Buffer>>();
function icon(name: string) {
  let file = files.get(name);
  if (!file) {
    file = readFile(path.join(process.cwd(), "public", "icons", name));
    file.catch(() => files.delete(name));
    files.set(name, file);
  }
  return file;
}

export async function buildEmail(content: EmailContent, user: { id: string; name: string | null; email: string }, origin: URL): Promise<OutgoingEmail> {
  const template = messageTemplate(content.template);
  if (!template) throw new InputError("Template email tidak ditemukan. Pilih template lain.");
  const token = emailToken(user.id);
  const url = (to: string) => new URL(to, origin).href;
  const text = (value: string) => personalize(value, user.name);
  const subject = text(content.subject);
  const images = new Map<string, string>();
  const rendered = renderEmail({
    template: template.id, subject, heading: text(content.heading), body: text(content.body),
    // Hanya gambar yang dipakai template ini yang ikut dilampirkan.
    image: (name) => {
      const cid = `${name.replaceAll("/", "-")}@jatahin`;
      images.set(name, cid);
      return `cid:${cid}`;
    },
    links: {
      button: url(template.page), home: url("/"), guide: url("/cara-pakai"), contact: url("/kontak"),
      privacy: url("/kebijakan-privasi"), unsubscribe: url(`/berhenti-email/${token}`),
    },
  });
  return {
    to: { name: user.name ?? "", address: user.email },
    subject, ...rendered,
    unsubscribeUrl: url(`/api/email/berhenti?t=${token}`),
    attachments: await Promise.all(Array.from(images, async ([name, cid]) => ({
      filename: `${name.replaceAll("/", "-")}.png`, content: await icon(`${name}.png`), cid,
    }))),
  };
}
