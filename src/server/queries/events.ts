import { unstable_cache } from "next/cache";
import { cache } from "react";
import { currentEvent } from "@/domain/events";
import { dayKey, todayKey } from "@/lib/calendar";
import { db } from "../db";
import { optionalRows } from "./optional";

export const eventTag = "festive-events";

export async function allEvents() {
  const rows = await db.festiveEvent.findMany({ orderBy: [{ startsOn: "asc" }, { createdAt: "asc" }], take: 100 });
  return rows.map(({ id, scene, greeting, startsOn, endsOn, yearly, published }) => ({
    id, scene, greeting, yearly, published, startsOn: dayKey(startsOn), endsOn: dayKey(endsOn),
  }));
}
const cachedEvents = unstable_cache(allEvents, [eventTag], { tags: [eventTag], revalidate: 60 });

/** Hiasan hari besar untuk hari ini (WIB), atau null. */
export const todayEvent = cache(async () => currentEvent(await optionalRows("Hiasan hari besar", cachedEvents), todayKey()));
