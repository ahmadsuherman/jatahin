import { revalidatePath } from "next/cache";
export function refreshBudget() {
  for (const path of ["/beranda", "/hari-ini", "/tambah", "/riwayat", "/cycle/baru", "/profil/template", "/tabungan"])
    revalidatePath(path);
  revalidatePath("/riwayat/[cycleId]", "page");
}
export function refreshTemplates() {
  revalidatePath("/profil/template");
  revalidatePath("/cycle/baru");
  revalidatePath("/beranda");
}
