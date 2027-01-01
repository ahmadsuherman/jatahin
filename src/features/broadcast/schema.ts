import { z } from "zod";
import { adminLine } from "@/features/admin/text";
import { kikiMoods, type KikiMood } from "@/domain/kiki-mood";
import { broadcastPages, MAX_BROADCAST_BODY, MAX_BROADCAST_TITLE, type BroadcastPage } from "@/domain/broadcast";

export const broadcastSchema = z
  .object({
    requestKey: z.uuid(),
    title: adminLine("Judul", 3, MAX_BROADCAST_TITLE),
    body: adminLine("Isi notifikasi", 5, MAX_BROADCAST_BODY),
    page: z.enum(broadcastPages.map(({ path }) => path) as [BroadcastPage, ...BroadcastPage[]], { error: "Pilih halaman tujuan." }),
    mood: z.enum(kikiMoods.map(({ id }) => id) as [KikiMood, ...KikiMood[]], { error: "Pilih ekspresi Kiki." }),
    intent: z.enum(["uji", "kirim"]),
  })
  .strict();
