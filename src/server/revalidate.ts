import { revalidatePath } from "next/cache";
export function refreshBudget() {
  for (const path of ["/beranda", "/hari-ini", "/tambah", "/riwayat", "/cycle/baru", "/profil/template"])
    revalidatePath(path);
  revalidatePath("/riwayat/[cycleId]", "page");
}
export function refreshProfile() {
  for (const path of ["/profil", "/cycle/baru", "/beranda"]) revalidatePath(path);
}
export function refreshTemplates() {
  revalidatePath("/profil/template");
  revalidatePath("/cycle/baru");
  revalidatePath("/beranda");
}
