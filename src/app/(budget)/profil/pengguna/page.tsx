import { isUserGroup } from "@/domain/user-activity";
import { SettingsSubpage } from "@/features/settings/settings-list";
import { UserList } from "@/features/users/user-list";
import { groupCounts, listUsers } from "@/server/queries/users";
import { requireAdmin } from "@/server/require-admin";

type Search = Record<"status" | "cari" | "hal", string | string[] | undefined>;

export default async function Users({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdmin();
  const { status, cari, hal } = await searchParams;
  const group = isUserGroup(status) ? status : undefined;
  const search = typeof cari === "string" ? cari.trim().slice(0, 80) || undefined : undefined;
  const now = new Date();
  const [counts, list] = await Promise.all([groupCounts(now), listUsers({ group, search, page: Math.trunc(Number(hal)) || 1 }, now)]);
  return (
    <SettingsSubpage title="Pengguna" description="Lihat siapa yang masih aktif, dan siapa yang perlu disapa lagi.">
      <UserList counts={counts} group={group} search={search} now={now} {...list} />
    </SettingsSubpage>
  );
}
