import { notFound } from "next/navigation";
import Link from "@/components/ui/app-link";
import { Icon } from "@/components/ui/icon";
import { sinceLabel, userGroup } from "@/domain/user-activity";
import { SettingsSubpage } from "@/features/settings/settings-list";
import { AccountStatus } from "@/features/users/account-status";
import { GroupPill, UserInitial } from "@/features/users/user-badge";
import { idSchema } from "@/lib/validation";
import { userDetail } from "@/server/queries/users";
import { isAdmin, requireAdmin } from "@/server/require-admin";

const format = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "long" });

export default async function UserPage({ params }: { params: Promise<{ userId: string }> }) {
  await requireAdmin();
  const id = idSchema.safeParse((await params).userId).data;
  const user = id ? await userDetail(id) : null;
  if (!user) notFound();
  const now = new Date(), group = userGroup(user, now);
  const facts: [string, string][] = [
    ["Terakhir aktif", sinceLabel(user.lastActiveAt, now)],
    ["Catatan terakhir", user.lastRecordAt ? sinceLabel(user.lastRecordAt, now) : "Belum pernah"],
    ["Periode jatah", String(user.counts.cycles)],
    ["Target tabungan", String(user.counts.savingGoals)],
    ["Pengingat Kiki", user.dailyReminderEnabled ? `${user.counts.pushSubscriptions} perangkat` : "Mati"],
    ["Email Jatahin", user.emailOptOutAt ? "Berhenti" : "Menerima"],
  ];
  return (
    <SettingsSubpage title={user.name ?? "Tanpa nama"} description={`Bergabung ${format.format(user.createdAt)}`} back={["/profil/pengguna", "Pengguna"]}>
      <section aria-label="Akun" className="glass space-y-5 p-5">
        <div className="flex items-center gap-4">
          <UserInitial name={user.name} email={user.email} group={group} large />
          <div className="min-w-0 space-y-2">
            <p className="break-all text-sm font-medium leading-5">{user.email}</p>
            <GroupPill group={group} />
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-4 border-t border-line/10 pt-5">
          {facts.map(([label, value]) => (
            <div key={label}><dt className="text-xs text-muted">{label}</dt><dd className="mt-0.5 text-sm font-semibold tabular-nums">{value}</dd></div>
          ))}
        </dl>
        {user.deactivatedAt && <p className="text-xs leading-5 text-muted">Dinonaktifkan {format.format(user.deactivatedAt)}.</p>}
      </section>
      {!user.deactivatedAt && (
        <section aria-label="Email" className="space-y-3">
          {user.emailOptOutAt
            ? <p className="rounded-2xl bg-amber/10 px-4 py-3 text-xs leading-5 text-amber">Pengguna ini berhenti menerima email sejak {format.format(user.emailOptOutAt)}.</p>
            : <Link href={`/profil/kirim-email?untuk=${user.id}`} className="primary w-full"><Icon name="mail" className="h-5 w-5" />Kirim email</Link>}
          {user.lastEmail?.sentAt && <p className="text-center text-xs leading-5 text-muted">Email terakhir {sinceLabel(user.lastEmail.sentAt, now).toLowerCase()}: {user.lastEmail.campaign.subject}</p>}
        </section>
      )}
      {isAdmin(user)
        ? <p className="glass p-5 text-sm leading-6 text-muted">Ini akun admin, jadi tidak bisa dinonaktifkan.</p>
        : <AccountStatus key={user.deactivatedReason} id={user.id} reason={user.deactivatedAt ? user.deactivatedReason ?? "" : null} />}
    </SettingsSubpage>
  );
}
