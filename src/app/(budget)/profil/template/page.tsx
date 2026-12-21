import { requireUser } from "@/server/require-user";
import { userTemplates } from "@/server/queries/profile";
import { TemplateForm } from "@/features/templates/template-form";
import { TemplateList } from "@/features/templates/template-list";
import { activeCycle } from "@/server/queries/cycles";
import { CycleSetupGuide } from "@/features/cycles/cycle-setup-guide";
import { PageTour } from "@/features/onboarding/page-tour";
import { DAY_MS, displayDay } from "@/lib/calendar";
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
    <div className="mx-auto max-w-xl space-y-7">
      <header>
        <p className="eyebrow">Kebutuhan yang berulang</p>
        <h1 className="page-title mt-3">Pengeluaran rutin.</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Simpan kebutuhan sehari-hari, seperti makan atau transportasi. Daftar ini akan mengisi rencana harian dalam periode jatahmu.
        </p>
      </header>
      {cycle && !cycle.dailyTargets.length && <CycleSetupGuide cycle={cycle} templates={templates} inTemplates />}
      <section>
        <h2 className="section-title mb-4">
          Pengeluaran tersimpan{" "}
          <span className="text-muted">· {templates.length}</span>
        </h2>
        {templates.length ? (
          <TemplateList templates={templates} periodEnd={periodEnd} />
        ) : (
          <p className="rounded-2xl border border-dashed border-line/20 p-5 text-sm text-muted">
            Belum ada pengeluaran rutin. Tambahkan kebutuhan pertamamu di bawah.
          </p>
        )}
      </section>
      <section id="tambah-pengeluaran" className="scroll-mt-5">
        <h2 className="section-title mb-4">Tambah pengeluaran rutin</h2>
        <TemplateForm periodEnd={periodEnd} />
      </section>
      <PageTour id="pengeluaran-rutin" show={!hasSeenTour(user.toursSeen, "pengeluaran-rutin")} />
    </div>
  );
}
