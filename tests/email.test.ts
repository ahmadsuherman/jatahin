import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { createServer, type Socket } from "node:net";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import { broadcastPages, MAX_BROADCAST_BODY, MAX_BROADCAST_TITLE } from "../src/domain/broadcast";
import { messageTemplates, templateCategories, unfilledPart, withYear } from "../src/domain/message-templates";
import { emailConfig } from "../src/lib/email-env";
import { emailToken, emailTokenUser } from "../src/lib/email-token";
import { buildEmail } from "../src/server/email/message";
import { emailFailure, smtpSender } from "../src/server/email/transport";

process.env.AUTH_SECRET = "rahasia-uji-yang-cukup-panjang-123456";
const origin = new URL("https://jatahin.test");
const content = { template: "kangen", subject: "Kiki kangen kamu, {nama}", heading: "Halo {nama}", body: "Baris satu\nbaris dua\n\nParagraf <b>kedua</b>" };

test("setiap template muat di batas push dan email, dan kategorinya terisi", () => {
  assert.equal(new Set(messageTemplates.map(({ id }) => id)).size, messageTemplates.length);
  for (const { id, push, email, page } of messageTemplates) {
    const title = withYear(push.title, "2026-12-31");
    assert.ok(title.length >= 3 && title.length <= MAX_BROADCAST_TITLE, id);
    assert.ok(push.body.length >= 5 && push.body.length <= MAX_BROADCAST_BODY, id);
    assert.ok(email.subject.length <= 90 && email.heading.length <= 90 && email.body.length <= 1500 && id.length <= 30, id);
    assert.ok(!`${push.title}${push.body}`.includes("{nama}"), `${id}: push tidak punya nama penerima`);
    assert.ok(broadcastPages.some(({ path }) => path === page), id);
  }
  for (const { id } of templateCategories) assert.ok(messageTemplates.filter(({ category }) => category === id).length >= 3, id);
});

test("tahun mengikuti tanggal dan bagian kurung siku terdeteksi", () => {
  assert.equal(withYear("Selamat {tahun}", "2026-12-28"), "Selamat 2027");
  assert.equal(withYear("Selamat {tahun}", "2027-01-02"), "Selamat 2027");
  assert.equal(unfilledPart("Baru: [nama fitur]"), "[nama fitur]");
  assert.equal(unfilledPart("Sudah terisi"), null);
});

test("tautan berhenti hanya berlaku untuk akun yang ditandatangani", () => {
  const token = emailToken("akun1");
  assert.equal(emailTokenUser(token), "akun1");
  assert.equal(emailTokenUser(token.replace("akun1", "akun2")), null);
  assert.equal(emailTokenUser(token, "rahasia-lain"), null);
  for (const broken of ["", "akun1", "akun1.", `${token}x`, "AKUN.1"]) assert.equal(emailTokenUser(broken), null);
});

test("konfigurasi SMTP memakai port 465 dan alamat login sebagai pengirim", () => {
  const env = { SMTP_HOST: "smtp.example.invalid", SMTP_USER: "halo@example.invalid", SMTP_PASSWORD: "x" };
  assert.deepEqual(emailConfig(env), { host: "smtp.example.invalid", port: 465, user: "halo@example.invalid", password: "x", from: "halo@example.invalid" });
  assert.equal(emailConfig({ ...env, SMTP_PASSWORD: "" }), null);
  assert.equal(emailConfig({ ...env, SMTP_USER: "bukan-email" }), null);
  assert.equal(emailConfig({ ...env, SMTP_USER: "bukan-email", EMAIL_FROM: "a@example.invalid", SMTP_PORT: "587" })?.port, 587);
});

test("nama dan isi pengguna tidak menjadi HTML", async () => {
  const email = await buildEmail(content, { id: "akun1", name: "<img/src=x> Budi", email: "a@example.invalid" }, origin);
  assert.ok(!email.html.includes("<img/src=x>") && email.html.includes("Halo &lt;img/src=x&gt;"));
  assert.ok(email.html.includes("Baris satu<br>baris dua") && email.html.includes("Paragraf &lt;b&gt;kedua&lt;/b&gt;"));
  assert.ok(email.html.includes("https://jatahin.test/hari-ini") && email.text.includes(`https://jatahin.test/berhenti-email/${emailToken("akun1")}`));
  assert.equal((await buildEmail(content, { id: "a", name: null, email: "a@example.invalid" }, origin)).subject, "Kiki kangen kamu, teman");
});

test("semua gambar di setiap template tersedia, dan tidak ada emoji bawaan di badan email", async () => {
  for (const { id, email: { subject, heading, body } } of messageTemplates) {
    const email = await buildEmail({ template: id, subject, heading, body }, { id: "akun1", name: "Budi", email: "a@example.invalid" }, origin);
    assert.ok(existsSync(`public/icons/email/hero-${id}.png`), id);
    for (const [, cid] of email.html.matchAll(/src="cid:([^"]+)"/g)) assert.ok(email.attachments.some((file) => file.cid === cid && file.content.length > 500), `${id}: ${cid}`);
    assert.doesNotMatch(email.html.slice(email.html.indexOf("<body")), /\p{Extended_Pictographic}/u, id);
    assert.ok(email.html.length < 60_000 && email.attachments.reduce((sum, file) => sum + file.content.length, 0) < 200_000, id);
  }
});

test("kegagalan dibedakan antara penerima, batas kirim, dan server", () => {
  assert.equal(emailFailure({ code: "EENVELOPE", responseCode: 550, command: "RCPT TO" }).status, "rejected");
  assert.equal(emailFailure({ code: "EENVELOPE", responseCode: 451, command: "RCPT TO" }).status, "later");
  assert.equal(emailFailure({ code: "EENVELOPE", responseCode: 553, command: "MAIL FROM" }).status, "down");
  assert.equal(emailFailure({ code: "EAUTH", responseCode: 535 }).status, "down");
  assert.equal(emailFailure({ code: "ETIMEDOUT" }).status, "down");
});

/** Server SMTP kecil di komputer ini: menerima semuanya kecuali alamat yang diawali "tolak". */
async function fakeSmtp() {
  const messages: string[] = [], sockets = new Set<Socket>();
  const server = createServer((socket) => {
    sockets.add(socket); socket.on("close", () => sockets.delete(socket)).on("error", () => {});
    let data: string | null = null, buffer = "";
    socket.write("220 uji\r\n");
    socket.on("data", (chunk) => {
      buffer += chunk;
      if (data !== null) {
        const end = buffer.indexOf("\r\n.\r\n");
        if (end < 0) return;
        messages.push(buffer.slice(0, end)); buffer = buffer.slice(end + 5); data = null; socket.write("250 ok\r\n");
      }
      for (let at = buffer.indexOf("\r\n"); at >= 0 && data === null; at = buffer.indexOf("\r\n")) {
        const line = buffer.slice(0, at).toUpperCase(); buffer = buffer.slice(at + 2);
        if (line.startsWith("EHLO")) socket.write("250-uji\r\n250 AUTH PLAIN\r\n");
        else if (line.startsWith("AUTH")) socket.write("235 ok\r\n");
        else if (line.startsWith("RCPT TO:<TOLAK")) socket.write("550 tidak ada\r\n");
        else if (line === "DATA") { data = ""; socket.write("354 kirim\r\n"); }
        else socket.write("250 ok\r\n");
      }
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { messages, port: (server.address() as AddressInfo).port, stop: () => { sockets.forEach((socket) => socket.destroy()); server.close(); } };
}

test("email terkirim lewat SMTP dengan gambar di dalamnya dan tombol berhenti bawaan", async (t) => {
  const smtp = await fakeSmtp();
  const { send, close } = smtpSender({ host: "127.0.0.1", port: smtp.port, user: "u", password: "p", from: "halo@example.invalid" });
  t.after(() => { close(); smtp.stop(); });
  const email = await buildEmail(content, { id: "akun1", name: "Budi Uji", email: "budi@example.invalid" }, origin);
  assert.deepEqual(await send(email), { status: "accepted" });
  const raw = smtp.messages[0].replace(/\r\n[ \t]+/g, " ");
  assert.match(raw, /^From: "?Jatahin"? <halo@example\.invalid>/m);
  assert.match(raw, /^List-Unsubscribe: <https:\/\/jatahin\.test\/api\/email\/berhenti\?t=akun1\.[\w-]{43}>/m);
  assert.match(raw, /^List-Unsubscribe-Post: List-Unsubscribe=One-Click/m);
  assert.match(raw, /Content-Id: <email-hero-kangen@jatahin>/i);
  assert.match(raw, /text\/plain/);
  assert.equal((await send({ ...email, to: { name: "", address: "tolak@example.invalid" } })).status, "rejected");
});

test("server yang mati dilaporkan sebagai masalah koneksi", async () => {
  const smtp = await fakeSmtp(); smtp.stop();
  const { send, close } = smtpSender({ host: "127.0.0.1", port: smtp.port, user: "u", password: "p", from: "halo@example.invalid" });
  const outcome = await send(await buildEmail(content, { id: "akun1", name: null, email: "a@example.invalid" }, origin));
  close();
  assert.equal(outcome.status, "down");
});
