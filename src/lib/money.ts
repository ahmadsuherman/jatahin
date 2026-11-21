export function rupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

// Nominal ringkas untuk label grafik dan sel kalender: "186rb", "1,5jt".
export function shortRupiah(value: number): string {
  const absolute = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  const format = (amount: number) =>
    new Intl.NumberFormat("id-ID", { maximumFractionDigits: amount < 10 ? 1 : 0 }).format(amount);
  if (absolute >= 1_000_000) return `${sign}${format(absolute / 1_000_000)}jt`;
  if (absolute >= 1_000) return `${sign}${format(absolute / 1_000)}rb`;
  return `${sign}${absolute}`;
}
