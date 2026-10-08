import Link from "@/components/ui/app-link";
import { Icon } from "@/components/ui/icon";
import { displayDay } from "@/lib/calendar";

export function NewCycleButton({ endsOn, label = "Periode jatah baru" }: {
  endsOn?: string;
  label?: string;
}) {
  return endsOn ? (
    <div className="space-y-2">
      <button type="button" disabled className="secondary" aria-describedby="new-cycle-note">
        <Icon name="plus" className="h-4 w-4" />{label}
      </button>
      <p id="new-cycle-note" className="max-w-sm text-xs leading-5 text-muted">
        Periode jatahmu masih berjalan. Kamu bisa membuat periode baru mulai {displayDay(endsOn)}.
      </p>
    </div>
  ) : (
    <Link href="/cycle/baru" className="secondary">
      <Icon name="plus" className="h-4 w-4" />{label}
    </Link>
  );
}
