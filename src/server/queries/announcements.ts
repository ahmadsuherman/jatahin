import { unstable_cache } from "next/cache";
import { db } from "../db";
import { optionalRows } from "./optional";

export const announcementTag = "announcements";
const select = { id: true, text: true, urgent: true, startsAt: true, endsAt: true, published: true, revision: true } as const;

const upcoming = unstable_cache(
  () => db.announcement.findMany({ where: { published: true, endsAt: { gt: new Date() } }, orderBy: { startsAt: "asc" }, select }),
  [announcementTag],
  { tags: [announcementTag], revalidate: 60 },
);

export const publishedAnnouncements = () => optionalRows("Pengumuman", upcoming);

export function allAnnouncements() {
  return db.announcement.findMany({ orderBy: [{ endsAt: "desc" }, { createdAt: "desc" }], take: 50, select });
}
