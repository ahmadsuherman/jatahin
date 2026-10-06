import Link from "@/components/ui/app-link";
import { requireUser } from "@/server/require-user";
import { userTemplates } from "@/server/queries/profile";
import { todayKey } from "@/lib/calendar";
import { CycleForm } from "@/features/cycles/cycle-form";
import { EmptyState } from "@/components/ui/empty-state";
export default async function NewCycle() {
  const user = await requireUser();
  if (!user.paydayDay)
    return (
      <EmptyState
        title="Kapan tanggal gajianmu?"
        description="Atur tanggal gajian sebelum mulai membuat periode jatah."
        href="/profil"
        action="Atur tanggal gajian"
      />
    );
  const templates = await userTemplates(user.id);
  return (
    <div className="mx-auto max-w-xl space-y-7">
      <header>
        <p className="eyebrow">Dari gajian ke gajian</p>
        <h1 className="page-title mt-3">Jatah baru, mulai lagi.</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Tentukan saldo awal dan rentang waktu sampai gajian berikutnya.
        </p>
      </header>
      <Link
        href="/profil/template"
        className="block text-sm font-medium text-accent"
      >
        Periksa {templates.length} pengeluaran rutin sebelum mulai →
      </Link>
      <CycleForm
        today={todayKey()}
        payday={user.paydayDay}
        requestKey={crypto.randomUUID()}
        templateCount={templates.length}
      />
    </div>
  );
}
