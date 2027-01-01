/** Paling banyak lima tempat agar muat satu baris di ponsel: 1 2 3 … 40, 1 … 7 … 40, atau 1 … 38 39 40. */
export function pageWindow(page: number, pages: number): (number | "…")[] {
  if (pages <= 5) return Array.from({ length: pages }, (_, index) => index + 1);
  if (page <= 3) return [1, 2, 3, "…", pages];
  if (page >= pages - 2) return [1, "…", pages - 2, pages - 1, pages];
  return [1, "…", page, "…", pages];
}
