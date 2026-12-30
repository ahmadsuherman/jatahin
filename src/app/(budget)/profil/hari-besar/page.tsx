import { describeEvent, eventOccurrence, eventStatus, isEventScene } from "@/domain/events";
import { EventManager } from "@/features/events/event-manager";
import { SettingsSubpage } from "@/features/settings/settings-list";
import { DAY_MS, dayKey, displayDay, parseDay, todayKey } from "@/lib/calendar";
import { allEvents } from "@/server/queries/events";
import { requireAdmin } from "@/server/require-admin";

const order = { tayang: 0, terjadwal: 1, dijeda: 2, selesai: 3 };

export default async function ManageEvents() {
  await requireAdmin();
  const today = todayKey();
  const items = (await allEvents())
    .map((event) => {
      const scene = isEventScene(event.scene) ? event.scene : "perayaan";
      const { from, until } = eventOccurrence(event, today);
      return {
        ...event, scene, from,
        status: eventStatus(event, today),
        shown: describeEvent(scene, event.greeting, until).greeting,
        period: from === until ? displayDay(from) : `${displayDay(from)} sampai ${displayDay(until)}`,
      };
    })
    .sort((a, b) => order[a.status] - order[b.status] || a.from.localeCompare(b.from));
  return (
    <SettingsSubpage title="Hiasan hari besar" description="Latar dan ucapan di Beranda dan halaman utama. Jika tanggalnya bertemu, yang paling baru dimulai yang tampil.">
      <EventManager items={items} startsOn={today} endsOn={dayKey(new Date(parseDay(today).getTime() + 2 * DAY_MS))} />
    </SettingsSubpage>
  );
}
