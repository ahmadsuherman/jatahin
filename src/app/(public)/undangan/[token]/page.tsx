import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import AppLink from "@/components/ui/app-link";
import { Icon } from "@/components/ui/icon";
import { GoogleButton } from "@/features/auth/google-button";
import { PageIntro } from "@/features/public/public-ui";
import { AcceptInvite } from "@/features/savings/accept-invite";
import { inviteTokenSchema } from "@/features/savings/schema";
import { dayKey, displayDay } from "@/lib/calendar";
import { authIsConfigured } from "@/lib/env";
import { rupiah } from "@/lib/money";
import { privateRobots } from "@/lib/seo";
import { db } from "@/server/db";
import { findInvite } from "@/server/services/share-savings";

export const dynamic = "force-dynamic";
// Tautan ini rahasia: jangan diindeks dan jangan terbawa ke situs lain.
export const metadata: Metadata = {
  title: "Undangan menabung bersama", robots: privateRobots, referrer: "no-referrer",
};
const terms = [
  ["piggy", "Sisa target dibagi rata. Setoranmu hanya mengurangi jatah harianmu sendiri."],
  ["user", "Semua anggota melihat nama, setoran, dan catatan setoran satu sama lain di tabungan ini."],
  ["shield", "Saldo dan catatanmu yang lain tetap pribadi. Jatahin tidak menyimpan atau memindahkan uang."],
] as const;

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const configured = authIsConfigured();
  const invite = inviteTokenSchema.safeParse(token).success ? await findInvite(token) : null;
  const sessionId = configured ? (await auth())?.user.id : undefined;
  const user = sessionId ? await db.user.findUnique({ where: { id: sessionId }, select: { id: true } }) : null;
  if (!invite)
    return (
      <PageIntro eyebrow="Menabung bersama" title="Undangan ini tidak berlaku lagi." mood="sad">
        <p>Tautannya sudah dipakai, dibatalkan, atau lewat dari tujuh hari. Minta temanmu mengirim tautan baru.</p>
        <AppLink href={user ? "/tabungan" : "/"} className="primary warm-key">{user ? "Buka tabunganku" : "Kenali Jatahin"}</AppLink>
      </PageIntro>
    );
  if (user && invite.members.some((member) => member.userId === user.id)) redirect(`/tabungan/${invite.id}`);
  const mine = user?.id === invite.userId;
  const inviter = invite.user.name ?? "Temanmu";
  return (
    <div className="space-y-5">
      <PageIntro eyebrow="Menabung bersama" title={mine ? "Ini undangan darimu." : `${inviter} mengajakmu menabung.`} mood="love">
        <p className="break-words text-base font-semibold text-hero-ink">{invite.name}</p>
        {user && <p>Target {rupiah(invite.targetAmount)} sampai {displayDay(dayKey(invite.targetOn))}, sekarang {invite.members.length + 1} orang.</p>}
      </PageIntro>
      <section aria-label="Terima undangan" className="glass space-y-5 p-6">
        {mine ? (
          <>
            <p className="text-sm leading-6 text-muted">Kirim tautan ini ke satu temanmu. Setelah mereka bergabung, tautannya tidak bisa dipakai lagi.</p>
            <AppLink href={`/tabungan/${invite.id}`} className="primary w-full">Kembali ke tabungan</AppLink>
          </>
        ) : (
          <>
            <ul className="space-y-3 text-sm leading-6 text-muted">
              {terms.map(([icon, text]) => (
                <li key={text} className="flex items-start gap-3"><Icon name={icon} className="mt-0.5 h-5 w-5 shrink-0 text-accent" />{text}</li>
              ))}
            </ul>
            {user ? <AcceptInvite token={token} /> : (
              <div className="space-y-3">
                <GoogleButton disabled={!configured} invite={token} />
                <p className="text-xs leading-5 text-muted">Masuk dulu, lalu kamu akan kembali ke undangan ini.</p>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
