import { unstable_cache } from "next/cache";
import { db } from "../db";

export const announcementTag = "announcements";
const select = { id: true, text: true, urgent: true, startsAt: true, endsAt: true, published: true, revision: true } as const;

const upcoming = unstable_cache(
  () => db.announcement.findMany({ where: { published: true, endsAt: { gt: new Date() } }, orderBy: { startsAt: "asc" }, select }),
  [announcementTag],
  { tags: [announcementTag], revalidate: 60 },
);

/** Pengumuman hanya pelengkap: jika database lambat atau tabelnya belum ada, halaman tetap terbuka tanpanya. */
export async function publishedAnnouncements() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      upcoming(),
      new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("Timeout")), 2500); }),
    ]);
  } catch (error) {
    console.error("Pengumuman gagal dimuat", error instanceof Error ? error.name : "UnknownError");
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export function allAnnouncements() {
  return db.announcement.findMany({ orderBy: [{ endsAt: "desc" }, { createdAt: "desc" }], take: 50, select });
}
