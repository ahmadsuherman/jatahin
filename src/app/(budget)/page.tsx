import Link from "@/components/ui/app-link";
import { requireUser } from "@/server/require-user";
import { activeCycle, cycleBudget } from "@/server/queries/cycles";
import { dayKey, displayDay, todayKey } from "@/lib/calendar";
import { rupiah } from "@/lib/money";
import { BudgetSummary } from "@/components/budget-summary";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { DailyChecklist } from "@/features/targets/daily-checklist";
import { KikiMascot } from "@/components/mascot/kiki-mascot";
import { CycleSetupGuide } from "@/features/cycles/cycle-setup-guide";
import { userTemplates } from "@/server/queries/profile";
export default async function Home() {
  const user = await requireUser();
  const cycle = await activeCycle(user.id);
  const today = todayKey();
  const name = user.name?.trim().split(/\s+/)[0];
  if (!cycle)
    return (
      <div className="space-y-7">
        <div className="min-w-0 max-w-full">
          <p className="eyebrow">Rencana pertama dimulai di sini</p>
          <h1 className="page-title mt-3">Halo{name ? `, ${name}` : ""}.</h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            Buat ruang untuk kebutuhanmu, satu hari setiap kali.
          </p>
        </div>
        <KikiMascot welcome />
        <EmptyState
          title={
            user.paydayDay
              ? "Siap sampai gajian berikutnya?"
              : "Mulai dari tanggal gajian."
          }
          description={
            user.paydayDay
              ? "Masukkan deposit untuk memulai cycle. Setelah itu, tambahkan rutinitas dan terapkan sebagai target harian. Template yang sudah tersedia akan diterapkan saat cycle dibuat."
              : "Atur tanggal gajian agar Jatahin bisa menghitung periode anggaranmu."
          }
          href={user.paydayDay ? "/cycle/baru" : "/profil"}
          action={user.paydayDay ? "Buat cycle pertama" : "Atur tanggal gajian"}
          icon="wallet"
        />
        <Link
          href="/profil/template"
          className="flex items-center justify-between border-y border-line/10 py-5 text-sm font-medium"
        >
          Siapkan template pengeluaran rutin
          <Icon name="arrow" className="h-5 w-5" />
        </Link>
      </div>
    );
  const budget = cycleBudget(cycle);
  const targets = cycle.dailyTargets.filter(
    (target) => dayKey(target.targetOn) === today,
  );
  const paid = targets.filter((target) => target.paidAt !== null).length;
  const templates = cycle.dailyTargets.length ? [] : await userTemplates(user.id);
  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 max-w-full">
          <p className="eyebrow">{displayDay(today, true)}</p>
          <h1 className="page-title mt-3">Halo{name ? `, ${name}` : ""}.</h1>
          <p className="mt-2 text-sm text-muted">
            Ada rencana untuk hari yang lebih tenang.
          </p>
        </div>
        <Link href={`/riwayat/${cycle.id}`} className="secondary text-xs">
          Cycle berjalan
          <Icon name="chevron" className="h-4 w-4" />
        </Link>
      </div>
      {!cycle.dailyTargets.length && <CycleSetupGuide cycle={cycle} templates={templates} />}
      <div className="grid gap-6">
        <BudgetSummary budget={budget} />
        <section className="flex flex-col justify-center px-1 py-2">
          <p className="eyebrow">Sampai gajian berikutnya</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight">
            {displayDay(cycle.endsOn)}
          </h2>
          <dl className="mt-6 space-y-4 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Deposit awal</dt>
              <dd className="font-medium tabular-nums">
                {rupiah(cycle.depositAmount)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Target belum dibayar</dt>
              <dd className="font-medium tabular-nums">
                {rupiah(budget.remainingTarget)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Pengeluaran tambahan</dt>
              <dd className="font-medium tabular-nums">
                {rupiah(budget.extra)}
              </dd>
            </div>
          </dl>
        </section>
      </div>
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="section-title">Rutinitas hari ini</h2>
          <Link
            href="/hari-ini"
            className="flex items-center gap-1 text-xs font-medium text-accent"
          >
            {paid}/{targets.length} dibayar
            <Icon name="chevron" className="h-4 w-4" />
          </Link>
        </div>
        <Link href="/profil/template" className="secondary mb-4 w-full">
          <Icon name="plus" className="h-4 w-4" />
          {cycle.dailyTargets.length ? "Kelola rutinitas" : "Tambah rutinitas"}
        </Link>
        <div className="rounded-2xl border border-line/10 bg-surface/30 px-4 mb-3">
          <DailyChecklist
            targets={targets}
            today={today}
            extras={cycle.extraExpenses.filter(
              (expense) => dayKey(expense.spentOn) === today,
            )}
          />
        </div>
        {!targets.length && (
          <p className="rounded-2xl border border-dashed border-line/20 p-6 text-sm leading-6 text-muted">
            {cycle.dailyTargets.length
              ? "Tidak ada rutinitas yang dijadwalkan hari ini. Pengeluaran lainnya tetap bisa dicatat lewat Tambah."
              : "Checklist akan muncul setelah rutinitas diterapkan ke cycle ini. Pengeluaran tambahan tetap bisa dicatat lewat Tambah."}
          </p>
        )}
      </section>
      <p className="text-xs leading-5 text-muted">
        Periode {displayDay(cycle.startsOn)} sampai sebelum{" "}
        {displayDay(cycle.endsOn)}.
      </p>
    </div>
  );
}
