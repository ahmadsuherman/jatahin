import type { Metadata } from "next";
import AppLink from "@/components/ui/app-link";
import { EmailPreferenceButton } from "@/features/email/email-preference";
import { PageIntro } from "@/features/public/public-ui";
import { emailTokenUser } from "@/lib/email-token";
import { privateRobots } from "@/lib/seo";
import { db } from "@/server/db";

export const dynamic = "force-dynamic";
// Tautan ini khusus satu akun: jangan diindeks dan jangan terbawa ke situs lain.
export const metadata: Metadata = { title: "Email dari Jatahin", robots: privateRobots, referrer: "no-referrer" };

export default async function EmailPreference({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const id = emailTokenUser(token);
  const user = id ? await db.user.findUnique({ where: { id }, select: { emailOptOutAt: true } }) : null;
  if (!user)
    return (
      <PageIntro eyebrow="Email dari Jatahin" title="Tautan ini tidak berlaku." mood="waiting">
        <p>Buka lagi dari email terbaru, atau atur lewat Pengaturan setelah masuk.</p>
        <AppLink href="/profil/pengingat" className="primary warm-key">Buka Pengaturan</AppLink>
      </PageIntro>
    );
  const receiving = !user.emailOptOutAt;
  return (
    <div className="space-y-5">
      <PageIntro eyebrow="Email dari Jatahin" title={receiving ? "Mau berhenti menerima email?" : "Kamu sudah berhenti menerima email."} mood={receiving ? "waiting" : "sleepy"}>
        <p>{receiving ? "Kiki tidak akan mengirim pengingat, ucapan, atau kabar lewat email lagi." : "Kiki tidak akan mengirim email lagi. Berubah pikiran? Kamu bisa menyalakannya kapan saja."}</p>
      </PageIntro>
      <section aria-label="Pilihan email" className="glass space-y-4 p-6">
        <EmailPreferenceButton key={String(receiving)} token={token} receiving={receiving} />
        <p className="text-xs leading-5 text-muted">Akun, catatan, dan notifikasi Pengingat Kiki tidak berubah.</p>
      </section>
    </div>
  );
}
