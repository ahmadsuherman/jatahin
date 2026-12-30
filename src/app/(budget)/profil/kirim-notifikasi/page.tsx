import { broadcastPages } from "@/domain/broadcast";
import { BroadcastManager } from "@/features/broadcast/broadcast-manager";
import { SettingsSubpage } from "@/features/settings/settings-list";
import { configuredPush } from "@/lib/push-env";
import { broadcastAudience, recentBroadcasts } from "@/server/notifications/broadcast";
import { requireAdmin } from "@/server/require-admin";

// Pengiriman ke banyak perangkat berjalan sampai 20 detik.
export const maxDuration = 60;
const sentAt = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" });

export default async function SendNotification() {
  await requireAdmin();
  const [audience, rows] = await Promise.all([broadcastAudience(), recentBroadcasts()]);
  return (
    <SettingsSubpage title="Kirim notifikasi" description="Kabar dari Jatahin untuk pengguna yang menyalakan Pengingat Kiki.">
      <BroadcastManager
        audience={audience}
        ready={configuredPush() !== null}
        items={rows.map(({ id, title, body, mood, page, devices, accepted, waiting, createdAt }) => ({
          id, title, body, mood, devices, accepted, waiting,
          sentAt: `${sentAt.format(createdAt)} WIB`,
          pageLabel: broadcastPages.find(({ path }) => path === page)?.label ?? "Hari ini",
        }))}
      />
    </SettingsSubpage>
  );
}
