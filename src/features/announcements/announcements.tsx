import { cookies } from "next/headers";
import { activeAnnouncements, announcementCookie } from "@/domain/announcements";
import { publishedAnnouncements } from "@/server/queries/announcements";
import { AnnouncementBar } from "./announcement-bar";

/** Pengumuman yang sedang tayang dan belum ditutup di perangkat ini, untuk halaman publik, masuk, dan aplikasi. */
export async function Announcements() {
  const closed = (await cookies()).get(announcementCookie)?.value;
  const items = activeAnnouncements(await publishedAnnouncements(), new Date(), closed);
  return <AnnouncementBar key={items.map((item) => item.key).join()} items={items} />;
}
