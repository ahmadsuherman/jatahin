import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AppLink from "@/components/ui/app-link";
import { Icon } from "@/components/ui/icon";
import { KikiMotionArtwork } from "@/components/mascot/kiki-motion-artwork";
import { logout } from "@/features/auth/actions";
import { contactEmail } from "@/features/public/content/contact";
import { PublicShell } from "@/features/public/public-shell";
import { privateRobots } from "@/lib/seo";
import { sessionUser } from "@/server/require-user";

export const metadata: Metadata = { title: "Akun dinonaktifkan", robots: privateRobots };
export const dynamic = "force-dynamic";
const format = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "long" });
const effects = [
  ["shield", "Catatanmu tetap tersimpan", "Periode, pengeluaran, dan tabunganmu tidak dihapus."],
  ["bell", "Pengingat berhenti", "Kiki tidak mengirim notifikasi atau email selama akun nonaktif."],
  ["key", "Akses API tertutup", "Token yang pernah kamu buat tidak bisa membaca data."],
] as const;

export default async function Deactivated() {
  const user = await sessionUser();
  if (!user) redirect("/masuk");
  if (!user.deactivatedAt) redirect("/beranda");
  const mail = `mailto:${contactEmail}?subject=${encodeURIComponent("Peninjauan akun Jatahin")}&body=${encodeURIComponent("Halo Jatahin,\n\nAkunku dinonaktifkan dan aku ingin meminta peninjauan.\n\nPenjelasanku:\n")}`;
  return (
    <PublicShell>
      <div className="space-y-6">
        <header className="hero-card relative isolate overflow-hidden !p-6 text-center">
          <span aria-hidden="true" className="hero-rings" />
          <span className="inline-flex items-center gap-2 rounded-xl bg-hero-ink/10 px-3 py-1.5 text-xs font-semibold text-hero-warn">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-hero-warn" />Akun nonaktif
          </span>
          <KikiMotionArtwork pose="sad" className="mx-auto mt-4 h-36 w-36" />
          <h1 className="page-title mt-3">Akunmu sedang dinonaktifkan.</h1>
          <p className="mt-3 text-sm leading-6 text-hero-muted">
            {user.name ? `Hai ${user.name.split(" ")[0]}, untuk` : "Untuk"} saat ini kamu belum bisa membuka Jatahin. Kiki ikut sedih.
          </p>
        </header>
        <section aria-labelledby="alasan" className="glass overflow-hidden">
          <div className="border-l-4 border-danger/70 p-5">
            <h2 id="alasan" className="text-sm font-semibold">Alasannya</h2>
            <p className="mt-2 whitespace-pre-line break-words text-base leading-7">{user.deactivatedReason || "Pengelola belum menuliskan alasan. Hubungi kami untuk penjelasan."}</p>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 border-t border-line/10 p-5 text-sm">
            <dt className="text-muted">Akun</dt><dd className="break-all text-right font-medium">{user.email}</dd>
            <dt className="text-muted">Sejak</dt><dd className="text-right font-medium">{format.format(user.deactivatedAt)}</dd>
          </dl>
        </section>
        <div className="grid gap-4">
          <a href={mail} className="primary w-full"><Icon name="mail" className="h-5 w-5" />Minta peninjauan</a>
          <AppLink href="/beranda" className="secondary !min-h-12 w-full">Periksa status lagi</AppLink>
          <p className="text-center text-xs leading-5 text-muted">
            Kirim dari email akunmu agar mudah kami kenali, atau tulis ke <span className="font-medium text-ink">{contactEmail}</span>.
          </p>
        </div>
        <section aria-labelledby="dampak">
          <h2 id="dampak" className="section-title mb-3">Selama akun nonaktif</h2>
          <ul className="glass space-y-5 p-5">
            {effects.map(([icon, title, note]) => (
              <li key={title} className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent"><Icon name={icon} className="h-5 w-5" /></span>
                <span className="min-w-0 text-sm"><span className="block font-semibold">{title}</span><span className="mt-0.5 block leading-6 text-muted">{note}</span></span>
              </li>
            ))}
          </ul>
        </section>
        <form action={logout}>
          <input type="hidden" name="intent" value="logout" />
          <button className="secondary !min-h-12 w-full"><Icon name="logout" className="h-5 w-5" />Masuk dengan akun lain</button>
        </form>
      </div>
    </PublicShell>
  );
}
