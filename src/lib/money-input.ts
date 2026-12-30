/** Batas kolom Int (32-bit bertanda) di MySQL, tempat semua nominal disimpan. */
export const MAX_RUPIAH = 2_147_483_647;

export function parseMoneyInput(value: string): string | null {
  if (!/^[\d.]*$/.test(value)) return null;
  return value.replaceAll(".", "").replace(/^0+(?=\d)/, "");
}

export function formatMoneyInput(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function moneyCaret(display: string, digitCount: number): number {
  if (digitCount <= 0) return 0;
  let count = 0;
  for (let index = 0; index < display.length; index++) {
    if (/\d/.test(display[index])) count++;
    if (count === digitCount) return index + 1;
  }
  return display.length;
}

export function deleteMoneySeparator(
  display: string,
  caret: number,
  direction: "Backspace" | "Delete",
): { digits: string; caret: number } | null {
  const separator = direction === "Backspace" ? caret - 1 : caret;
  if (display[separator] !== ".") return null;
  const removed = direction === "Backspace" ? separator - 1 : separator + 1;
  const edited = display.slice(0, removed) + display.slice(removed + 1);
  const digits = parseMoneyInput(edited) ?? "";
  const before = display.slice(0, direction === "Backspace" ? removed : caret);
  return {
    digits,
    caret: moneyCaret(
      formatMoneyInput(digits),
      before.replaceAll(".", "").length,
    ),
  };
}
