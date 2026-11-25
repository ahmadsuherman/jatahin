import Link from "@/components/ui/app-link";
import { Icon, type IconName } from "./icon";
export function EmptyState({
  title,
  description,
  href,
  action,
  icon = "leaf",
  actionTour,
}: {
  title: string;
  description: string;
  href?: string;
  action?: string;
  icon?: IconName;
  /** Anchor [data-tour] untuk tombol aksi. */
  actionTour?: string;
}) {
  return (
    <div className="glass px-6 py-10 text-center">
      <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-accent">
        <Icon name={icon} className="h-7 w-7" />
      </span>
      <h2 className="section-title">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
        {description}
      </p>
      {href && action && (
        <Link href={href} data-tour={actionTour} className="primary mt-6">
          {action}
          <Icon name="arrow" className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
