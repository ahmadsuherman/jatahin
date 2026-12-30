import { announcementStatus, wibInput } from "@/domain/announcements";
import { AnnouncementManager } from "@/features/announcements/announcement-manager";
import { SettingsSubpage } from "@/features/settings/settings-list";
import { allAnnouncements } from "@/server/queries/announcements";
import { requireAdmin } from "@/server/require-admin";

const format = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" });

export default async function ManageAnnouncements() {
  await requireAdmin();
  const now = new Date();
  const items = (await allAnnouncements()).map(({ id, text, urgent, published, startsAt, endsAt }) => ({
    id, text, urgent, published,
    status: announcementStatus({ published, startsAt, endsAt }, now),
    startsAt: wibInput(startsAt),
    endsAt: wibInput(endsAt),
    period: `${format.format(startsAt)} sampai ${format.format(endsAt)} WIB`,
  }));
  return (
    <SettingsSubpage title="Pengumuman" description="Teks berjalan di atas semua halaman, termasuk sebelum masuk. Hanya akunmu yang bisa mengubahnya.">
      <AnnouncementManager items={items} startsAt={wibInput(now)} endsAt={wibInput(new Date(now.getTime() + 2 * 86_400_000))} />
    </SettingsSubpage>
  );
}
