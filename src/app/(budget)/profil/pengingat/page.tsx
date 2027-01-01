import { requireUser } from "@/server/require-user";
import { NotificationSettings } from "@/features/notifications/notification-settings";
import { EmailPreferenceSwitch } from "@/features/email/email-preference";
import { SettingsSubpage } from "@/features/settings/settings-list";
import { configuredPush } from "@/lib/push-env";
import { pushDeviceHash } from "@/server/notifications/device";
import { db } from "@/server/db";
export default async function ReminderSettings() {
  const user = await requireUser();
  const deviceHash = await pushDeviceHash();
  const device = deviceHash ? await db.pushSubscription.findFirst({
    where: { userId: user.id, deviceHash }, select: { endpointHash: true },
  }) : null;
  return (
    <SettingsSubpage title="Pengingat Kiki" description="Sebentar saja untuk cek pengeluaran hari ini.">
      <NotificationSettings enabled={user.dailyReminderEnabled} endpointHash={device?.endpointHash ?? null} publicKey={configuredPush()?.publicKey ?? null} />
      <EmailPreferenceSwitch key={String(!user.emailOptOutAt)} receiving={!user.emailOptOutAt} />
    </SettingsSubpage>
  );
}
