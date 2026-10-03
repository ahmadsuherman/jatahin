import Link from "@/components/ui/app-link";
import { KikiMotionArtwork } from "@/components/mascot/kiki-motion-artwork";
import { Icon } from "@/components/ui/icon";
import { generateRemainingTargets } from "@/domain/generate-remaining-targets";
import type { TargetTemplate } from "@/domain/generate-daily-targets";
import { dayKey, displayDay, todayKey } from "@/lib/calendar";
import { rupiah } from "@/lib/money";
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
              ? "Rutinitas siap. Yuk, jadikan target."
              : "Deposit sudah masuk. Yuk, isi rencananya."}
          </h2>
        </div>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted">
        {templates.length
          ? "Selesaikan daftar rutinitasmu dulu, lalu terapkan sekaligus ke cycle ini."
          : "Tambahkan kebutuhan berulang, nominal, dan hari aktifnya. Setelah itu, terapkan ke cycle ini agar muncul di checklist harian."}
        {" "}Jatah aman akan menyesuaikan setelah target tersedia.
      </p>
      {templates.length > 0 && (
        <div className="my-4 border-y border-amber/20 py-3 text-sm leading-6">
          {targets.length ? (
            <>
              <p className="font-medium">
                {templates.length} rutinitas · {targets.length} target · {rupiah(planned)}
              </p>
              <p className="text-muted">
                Mulai {displayDay(todayKey())} sampai sebelum {displayDay(cycle.endsOn)}.
                Tanggal yang sudah lewat tidak ditambahkan.
              </p>
            </>
          ) : (
            <p className="text-muted">
              Hari aktif rutinitasmu tidak jatuh di sisa cycle ini. Kamu bisa mengubah
              hari aktif atau memakainya pada cycle berikutnya.
            </p>
          )}
        </div>
      )}
      <div className="mt-4 flex flex-col items-start gap-3">
        {targets.length > 0 && <ApplyRoutinesForm cycleId={cycle.id} />}
        {inTemplates ? (
          <a href="#tambah-rutinitas" className="secondary">
            Tambah rutinitas lagi<Icon name="plus" className="h-4 w-4" />
          </a>
        ) : (
          <Link href="/profil/template" className={templates.length ? "secondary" : "primary"}>
            {templates.length ? "Kelola rutinitas" : "Tambah rutinitas"}
            <Icon name="plus" className="h-4 w-4" />
          </Link>
        )}
      </div>
    </section>
  );
}
