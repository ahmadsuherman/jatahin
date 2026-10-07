import Link from "@/components/ui/app-link";
import { requireUser } from "@/server/require-user";
import { ProfileForm } from "@/features/profile/profile-form";
import { logout } from "@/features/auth/actions";
import { Icon } from "@/components/ui/icon";
import { FeedbackForm } from "@/features/feedback/feedback-form";
import { feedbackIsConfigured } from "@/lib/feedback-env";
import { TutorialTrigger } from "@/features/onboarding/tutorial-trigger";
import { NotificationSettings } from "@/features/notifications/notification-settings";
import { configuredPush } from "@/lib/push-env";
import { pushDeviceHash } from "@/server/notifications/device";
import { db } from "@/server/db";
import { VersionLink } from "@/features/changelog/version-link";
import { SupportCard } from "@/features/support/support-card";
export default async function Profile() {
  const user = await requireUser();
  const deviceHash = await pushDeviceHash();
  const device = deviceHash ? await db.pushSubscription.findFirst({
    where: { userId: user.id, deviceHash }, select: { endpointHash: true },
  }) : null;
  return (
    <div className="mx-auto max-w-xl space-y-7">
      <header>
        <p className="eyebrow">Rencana sesuai hidupmu</p>
        <h1 className="page-title mt-3">Profil & preferensi</h1>
      </header>
      <div className="flex items-center gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent/10 text-xl font-semibold text-accent">
          {(user.name ?? user.email)[0]?.toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold">{user.name ?? "Akun Google"}</p>
          <p className="mt-1 truncate text-sm text-muted">{user.email}</p>
        </div>
      </div>
      <ProfileForm paydayDay={user.paydayDay} />
      <Link
        href="/profil/template"
        className="flex items-center justify-between gap-3 rounded-2xl border border-line/10 bg-surface/40 p-5"
      >
        <span>
          <span className="block font-semibold">Pengeluaran rutin</span>
          <span className="mt-1 block text-sm text-muted">
            Biaya per hari dan pilihan hari pengeluaran
          </span>
        </span>
        <Icon name="chevron" className="h-5 w-5" />
      </Link>
      <TutorialTrigger />
      <NotificationSettings enabled={user.dailyReminderEnabled} endpointHash={device?.endpointHash ?? null} publicKey={configuredPush()?.publicKey ?? null} />
      <FeedbackForm available={feedbackIsConfigured()} />
      <SupportCard />
      <nav aria-label="Informasi Jatahin" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <Link href="/cara-pakai" className="text-accent underline underline-offset-4">
          Cara pakai
        </Link>
        <Link href="/kebijakan-privasi" className="text-accent underline underline-offset-4">
          Kebijakan Privasi
        </Link>
      </nav>
      <VersionLink />
      <p className="text-xs leading-5 text-muted">
        Tanggal dan pergantian hari mengikuti Waktu Indonesia Barat (WIB).
      </p>
      <form action={logout}>
        <input type="hidden" name="intent" value="logout" />
        <button className="secondary border-danger/60 text-danger hover:border-danger hover:bg-danger/10 focus-visible:outline-danger">
          <Icon name="logout" className="h-4 w-4" />
          Keluar dari akun
        </button>
      </form>
    </div>
  );
}
