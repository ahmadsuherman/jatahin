import Link from "@/components/ui/app-link";
import { KikiMotionArtwork } from "@/components/mascot/kiki-motion-artwork";
import { Icon } from "@/components/ui/icon";
import { generateRemainingTargets } from "@/domain/generate-remaining-targets";
import type { TargetTemplate } from "@/domain/generate-daily-targets";
import { dayKey, displayDay, todayKey } from "@/lib/calendar";
import { BudgetAmount } from "@/features/budget/budget-amount";
import { ApplyRoutinesForm } from "./apply-routines-form";

export function CycleSetupGuide({
  cycle,
  templates,
  inTemplates = false,
}: {
  cycle: { id: string; startsOn: Date; endsOn: Date };
  templates: readonly TargetTemplate[];
  inTemplates?: boolean;
}) {
  const targets = generateRemainingTargets(
    dayKey(cycle.startsOn),
    dayKey(cycle.endsOn),
    todayKey(),
    templates,
  );
  const planned = targets.reduce((total, target) => total + target.plannedAmount, 0);
  return (
    <section
      aria-labelledby="cycle-setup-title"
      className="rounded-panel border border-amber/25 bg-amber/5 p-5"
    >
      <div className="flex items-center gap-3">
        <KikiMotionArtwork pose="ready" className="h-24 w-24 shrink-0" />
        <div>
          <p className="eyebrow">Langkah selanjutnya</p>
          <h2 id="cycle-setup-title" className="mt-2 text-lg font-semibold leading-snug">
            {templates.length
              ? "Pengeluaran rutin siap. Yuk, jadikan target."
              : "Jatah awal sudah dicatat. Yuk, isi rencananya."}
          </h2>
        </div>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted">
        {templates.length
          ? "Lengkapi pengeluaran rutinmu, lalu terapkan sekaligus ke periode jatah ini."
          : "Tambahkan pengeluaran rutin, anggarannya, dan pilihan hari atau tanggalnya. Setelah itu, terapkan ke periode jatah ini agar muncul di daftar harian."}
        {" "}Jatah aman akan menyesuaikan setelah target tersedia.
      </p>
      {templates.length > 0 && (
        <div className="my-4 border-y border-amber/20 py-3 text-sm leading-6">
          {targets.length ? (
            <>
              <p className="font-medium">
                {templates.length} pengeluaran rutin · {targets.length} target · <BudgetAmount amount={planned} />
              </p>
              <p className="text-muted">
                Mulai {displayDay(cycle.startsOn)} sampai sebelum {displayDay(cycle.endsOn)}.
                Target tanggal lampau tetap belum dicentang. Catat pembayarannya melalui Riwayat.
              </p>
            </>
          ) : (
            <p className="text-muted">
              Hari yang dipilih tidak jatuh dalam periode jatah ini. Kamu bisa
              memilih hari lain atau memakainya pada periode berikutnya.
            </p>
          )}
        </div>
      )}
      <div className="mt-4 grid gap-3">
        {targets.length > 0 && <ApplyRoutinesForm cycleId={cycle.id} />}
        {inTemplates ? (
          <a href="#tambah-pengeluaran" className="secondary">
            {templates.length ? "Tambah pengeluaran lagi" : "Isi pengeluaran pertama"}
            <Icon name="plus" className="h-4 w-4" />
          </a>
        ) : (
          <Link href="/profil/template" className={templates.length ? "secondary" : "primary"}>
            {templates.length ? "Kelola pengeluaran rutin" : "Tambah pengeluaran rutin"}
            <Icon name="plus" className="h-4 w-4" />
          </Link>
        )}
      </div>
    </section>
  );
}
