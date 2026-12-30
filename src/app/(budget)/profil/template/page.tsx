import { requireUser } from "@/server/require-user";
import { userTemplates } from "@/server/queries/profile";
import { TemplateForm } from "@/features/templates/template-form";
import { TemplateList } from "@/features/templates/template-list";
import { activeCycle } from "@/server/queries/cycles";
import { CycleSetupGuide } from "@/features/cycles/cycle-setup-guide";
import { PageTour } from "@/features/onboarding/page-tour";
import { Icon } from "@/components/ui/icon";
import { KikiMark } from "@/components/brand/kiki-mark";
import { SettingsSubpage } from "@/features/settings/settings-list";
import { RoutineSummary } from "@/features/templates/routine-summary";
import { routineForecast } from "@/domain/routine-forecast";
import { DAY_MS, displayDay, todayKey } from "@/lib/calendar";
import { hasSeenTour } from "@/features/onboarding/tutorial-steps";
export default async function Templates() {
  const user = await requireUser();
  const [templates, cycle] = await Promise.all([userTemplates(user.id), activeCycle(user.id)]);
  // Periode berjalan yang sudah punya target: pengeluaran rutin bisa langsung
  // ditambahkan ke sisa periodenya. Periode tanpa target memakai Terapkan.
  const periodEnd = cycle?.dailyTargets.length
    ? displayDay(new Date(cycle.endsOn.getTime() - DAY_MS))
    : undefined;
  return (
    <SettingsSubpage
      title="Pengeluaran rutin."
      description="Simpan kebutuhan yang berulang, seperti makan atau transportasi. Daftar ini mengisi rencana harian dalam periode jatahmu."
    >
      {templates.length > 0 && (
        <RoutineSummary forecast={routineForecast(templates, todayKey())} count={templates.length} />
      )}
      {cycle && !cycle.dailyTargets.length && <CycleSetupGuide cycle={cycle} templates={templates} inTemplates />}
      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="section-title">
            Pengeluaran tersimpan{" "}
            <span className="text-muted">· {templates.length}</span>
          </h2>
          {templates.length > 0 && (
            <a href="#tambah-pengeluaran" className="secondary !min-h-9 shrink-0 !gap-1 !rounded-xl !px-3 !py-1 text-xs">
              <Icon name="plus" className="h-4 w-4" />
              Tambah
            </a>
          )}
        </div>
        {templates.length ? (
          <TemplateList templates={templates} periodEnd={periodEnd} />
        ) : (
          <div className="kiki-card">
            <KikiMark className="h-12 w-12 shrink-0" />
            <p className="text-sm leading-6 text-muted">
              Belum ada pengeluaran rutin. Tambahkan kebutuhan pertamamu di bawah.
            </p>
          </div>
        )}
      </section>
      <section id="tambah-pengeluaran" className="scroll-mt-5">
        <h2 className="section-title mb-3">Tambah pengeluaran rutin</h2>
        <TemplateForm periodEnd={periodEnd} />
      </section>
      <PageTour id="pengeluaran-rutin" show={!hasSeenTour(user.toursSeen, "pengeluaran-rutin")} />
    </SettingsSubpage>
  );
}
