import { userGroups, type UserGroup } from "@/domain/user-activity";

export const groupTones: Record<UserGroup, { soft: string; bar: string }> = {
  aktif: { soft: "bg-accent/15 text-accent", bar: "bg-[#8AC9AA]" },
  jarang: { soft: "bg-amber/15 text-amber", bar: "bg-hero-warm" },
  pasif: { soft: "bg-line/10 text-muted", bar: "bg-hero-ink/40" },
  nonaktif: { soft: "bg-danger/10 text-danger", bar: "bg-hero-warn" },
};
export const groupLabel = (group: UserGroup) => userGroups.find(({ id }) => id === group)!.label;

export function GroupPill({ group }: { group: UserGroup }) {
  return <span className={`whitespace-nowrap rounded-lg px-2 py-1 text-[0.6875rem] font-semibold ${groupTones[group].soft}`}>{groupLabel(group)}</span>;
}

export function UserInitial({ name, email, group, large = false }: { name: string | null; email: string; group: UserGroup; large?: boolean }) {
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center font-semibold ${large ? "h-14 w-14 rounded-2xl bg-mascot-cream text-2xl text-mascot-stripe" : `h-10 w-10 rounded-xl text-sm ${groupTones[group].soft}`}`}>
      {(name ?? email)[0]?.toUpperCase()}
    </span>
  );
}
