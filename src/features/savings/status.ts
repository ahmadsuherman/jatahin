import type { SavingStatus } from "@/domain/savings";

export const statusLabel: Record<SavingStatus, { label: string; className: string }> = {
  tercapai: { label: "Tercapai", className: "bg-accent/15 text-accent" },
  "lebih-cepat": { label: "Lebih cepat", className: "bg-accent/15 text-accent" },
  sesuai: { label: "Sesuai jalur", className: "bg-accent/10 text-accent" },
  tertinggal: { label: "Tertinggal", className: "bg-amber/15 text-amber" },
  terlewat: { label: "Lewat tanggal", className: "bg-danger/10 text-danger" },
};
