import Link from "@/components/ui/app-link";
import { requireUser } from "@/server/require-user";
import { userTemplates } from "@/server/queries/profile";
import { todayKey } from "@/lib/calendar";
import { CycleForm } from "@/features/cycles/cycle-form";
import { EmptyState } from "@/components/ui/empty-state";
import { currentCycle } from "@/server/queries/cycles";
import { dayKey } from "@/lib/calendar";
import { NewCycleButton } from "@/features/cycles/new-cycle-button";
import { savingsOverview } from "@/server/queries/savings";
import { PageTour } from "@/features/onboarding/page-tour";
import { hasSeenTour } from "@/features/onboarding/tutorial-steps";
export default async function NewCycle() {
  const user = await requireUser();
  const running = await currentCycle(user.id);
  if (running)
    return (
      <div className="space-y-6">
        <EmptyState title="Selesaikan periode jatahmu dulu."
          description="Satu periode berjalan membantu menjaga catatan dan jatah harianmu tetap jelas."
          href="/beranda" action="Kembali ke Beranda" />
        <NewCycleButton endsOn={dayKey(running.endsOn)} />
      </div>
    );
  const [templates, savings] = await Promise.all([userTemplates(user.id), savingsOverview(user.id)]);
  return (
    <div className="mx-auto max-w-xl space-y-7">
      <header>
        <p className="eyebrow">Rencana sesuai kebutuhanmu</p>
        <h1 className="page-title mt-3">Jatah baru, mulai lagi.</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Tentukan jatah dan rentang waktu pilihanmu, misalnya mingguan atau bulanan.
        </p>
      </header>
      <Link
        href="/profil/template"
        data-tour="periode-rutin"
        className="block text-sm font-medium text-accent"
      >
        Periksa {templates.length} pengeluaran rutin sebelum mulai →
      </Link>
      <CycleForm
        today={todayKey()}
        requestKey={crypto.randomUUID()}
        savingGoals={savings.active.map((goal) => goal.input)}
        templateCount={templates.length}
      />
      <PageTour id="periode-baru" show={!hasSeenTour(user.toursSeen, "periode-baru")} />
    </div>
  );
}
