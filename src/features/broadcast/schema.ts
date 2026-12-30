import { z } from "zod";
import { kikiMoods, type KikiMood } from "@/domain/kiki-mood";
import { broadcastPages, MAX_BROADCAST_BODY, MAX_BROADCAST_TITLE, type BroadcastPage } from "@/domain/broadcast";

const line = (label: string, min: number, max: number) => z.string()
  .transform((value) => value.replace(/\s+/g, " ").trim())
  .pipe(z.string().min(min, `${label} minimal ${min} karakter.`).max(max, `${label} maksimal ${max} karakter.`));

export const broadcastSchema = z
  .object({
    requestKey: z.uuid(),
    title: line("Judul", 3, MAX_BROADCAST_TITLE),
    body: line("Isi notifikasi", 5, MAX_BROADCAST_BODY),
    page: z.enum(broadcastPages.map(({ path }) => path) as [BroadcastPage, ...BroadcastPage[]], { error: "Pilih halaman tujuan." }),
    mood: z.enum(kikiMoods.map(({ id }) => id) as [KikiMood, ...KikiMood[]], { error: "Pilih ekspresi Kiki." }),
    intent: z.enum(["uji", "kirim"]),
  })
  .strict();
