/** Jatah aman di awal periode, dengan rumus dan pembulatan yang sama seperti Beranda. */
export function calculateDailyAllowance({ deposit, days, routine }: { deposit: number; days: number; routine: number }) {
  const reserved = routine * days;
  return { reserved, perDay: Math.floor((deposit - reserved) / days) };
}
