import { MAX_RUPIAH } from "../lib/money-input";

/** Jatah aman per hari jika pengeluaran sebesar `amount` dicatat. `available` adalah saldo setelah semua rencana disisihkan. */
export function safePerDayAfter(available: number, remainingDays: number, amount: number): number | null {
  return remainingDays > 0 ? Math.floor((available - amount) / remainingDays) : null;
}

/** Menekan satu tombol papan angka. Hasil yang melewati batas nominal diabaikan. */
export function pressAmountKey(digits: string, key: string): string {
  if (key === "hapus") return digits.slice(0, -1);
  const next = `${digits}${key}`.replace(/^0+/, "");
  return Number(next) > MAX_RUPIAH ? digits : next;
}

export interface ExpenseSuggestion {
  name: string;
  amount: number;
}

/** Nama yang paling sering dicatat, dengan nominal terakhirnya. Masukan diurutkan dari yang terbaru. */
export function expenseSuggestions(expenses: readonly ExpenseSuggestion[], limit = 6): ExpenseSuggestion[] {
  const found = new Map<string, ExpenseSuggestion & { count: number }>();
  for (const { name, amount } of expenses) {
    const key = name.trim().toLocaleLowerCase("id-ID");
    const known = found.get(key);
    if (known) known.count++;
    else found.set(key, { name: name.trim(), amount, count: 1 });
  }
  return Array.from(found.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
    .map(({ name, amount }) => ({ name, amount }));
}
