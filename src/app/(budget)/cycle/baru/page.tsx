import Link from "@/components/ui/app-link";
import { requireUser } from "@/server/require-user";
import { userTemplates } from "@/server/queries/profile";
import { todayKey } from "@/lib/calendar";
import { CycleForm } from "@/features/cycles/cycle-form";
import { Icon } from "@/components/ui/icon";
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
    <div className="space-y-6">
      <header>
        <p className="text-sm text-muted">Rencana sesuai kebutuhanmu</p>
        <h1 className="page-title mt-1">Jatah baru, mulai lagi.</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Tentukan jatah dan rentang waktu pilihanmu, misalnya mingguan atau bulanan.
        </p>
      </header>
      <Link href="/profil/template" data-tour="periode-rutin" className="tile flex items-center gap-3 p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
          <Icon name="wallet" className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">{templates.length ? `${templates.length} pengeluaran rutin` : "Belum ada pengeluaran rutin"}</span>
          <span className="mt-0.5 block text-xs leading-5 text-muted">{templates.length ? "Periksa dulu sebelum mulai" : "Tambahkan dulu sebelum mulai"}</span>
        </span>
        <Icon name="chevron" className="h-4 w-4 shrink-0 text-muted" />
      </Link>
      <CycleForm
        today={todayKey()}
        requestKey={crypto.randomUUID()}
        savingGoals={savings.active.map((goal) => goal.input)}
        templates={templates.map(({ id, name, plannedAmount, activeDaysMask, monthDaysMask, sortOrder }) => ({
          id, name, plannedAmount, activeDaysMask, monthDaysMask, sortOrder,
        }))}
      />
      <PageTour id="periode-baru" show={!hasSeenTour(user.toursSeen, "periode-baru")} />
    </div>
  );
}
