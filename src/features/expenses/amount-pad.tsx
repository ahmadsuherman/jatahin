"use client";
import { tapHaptic } from "@/lib/appearance-store";
import { pressAmountKey } from "@/domain/expense-draft";

const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "000", "0", "hapus"];
const labels: Record<string, string> = { "000": "Tambah tiga nol", hapus: "Hapus angka terakhir" };

export function AmountPad({ digits, onChange }: { digits: string; onChange: (digits: string) => void }) {
  return (
    <div role="group" aria-label="Papan angka" className="grid grid-cols-3 gap-x-2 gap-y-2.5">
      {keys.map((key) => (
        <button
          key={key}
          type="button"
          aria-label={labels[key]}
          onClick={() => {
            tapHaptic(8);
            onChange(pressAmountKey(digits, key));
          }}
          className="secondary hero-key pad-key"
        >
          {key === "hapus" ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-6 w-6">
              <path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7ZM12 9.5l5 5m0-5-5 5" />
            </svg>
          ) : key}
        </button>
      ))}
    </div>
  );
}
