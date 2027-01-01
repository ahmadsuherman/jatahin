import Link from "@/components/ui/app-link";
import { Icon } from "@/components/ui/icon";
import { Pagination } from "@/components/ui/pagination";
import { sinceLabel, userGroup, userGroups, type UserGroup } from "@/domain/user-activity";
import { rowClass, rowItemClass } from "@/features/settings/settings-list";
import { groupLabel, GroupPill, groupTones, UserInitial } from "./user-badge";

interface Row { id: string; name: string | null; email: string; lastActiveAt: Date; deactivatedAt: Date | null }

function listHref({ group, search }: { group?: UserGroup; search?: string }) {
  const query = new URLSearchParams({ ...(group && { status: group }), ...(search && { cari: search }) });
  return `/profil/pengguna${query.size ? `?${query}` : ""}`;
}

export function UserList({ counts, group, search, rows, total, page, pages, now }: {
  counts: Record<UserGroup, number>; group?: UserGroup; search?: string;
  rows: Row[]; total: number; page: number; pages: number; now: Date;
}) {
  const everyone = Object.values(counts).reduce((sum, count) => sum + count, 0);
  return (
    <>
      <section aria-label="Ringkasan pengguna" className="hero-card">
        <p className="text-sm font-medium text-hero-muted">Semua pengguna</p>
        <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">{everyone}</p>
        <div aria-hidden="true" className="mt-4 flex h-3 gap-1">
          {userGroups.map(({ id }) => counts[id] > 0 && (
            <span key={id} className={`min-w-1.5 rounded-[4px] ${groupTones[id].bar}`} style={{ flexGrow: counts[id], flexBasis: 0 }} />
          ))}
        </div>
        <p className="mt-3 text-xs leading-5 text-hero-muted">
          {everyone ? Math.round((counts.aktif / everyone) * 100) : 0}% memakai Jatahin dalam 7 hari terakhir.
        </p>
      </section>
      <nav aria-label="Kelompok pengguna" className="grid grid-cols-2 gap-3">
        {userGroups.map(({ id, label, hint }) => (
          <Link key={id} href={listHref({ group: group === id ? undefined : id, search })} scroll={false} aria-current={group === id ? "true" : undefined}
            className="tile choice block p-4">
            <span className="flex items-center gap-2 text-xs font-semibold">
              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${{ aktif: "bg-accent", jarang: "bg-amber", pasif: "bg-muted/60", nonaktif: "bg-danger" }[id]} ${group === id ? "ring-2 ring-canvas" : ""}`} />
              {label}
            </span>
            <span className="mt-1.5 block text-2xl font-semibold tabular-nums tracking-tight">{counts[id]}</span>
            <span className={`mt-0.5 block text-xs leading-5 ${group === id ? "opacity-80" : "text-muted"}`}>{hint}</span>
          </Link>
        ))}
      </nav>
      <form action="/profil/pengguna" role="search" className="flex items-start gap-2.5">
        {group && <input type="hidden" name="status" value={group} />}
        <input type="search" name="cari" defaultValue={search} maxLength={80} aria-label="Cari nama atau email" placeholder="Cari nama atau email" className="field min-w-0 flex-1" />
        <button className="primary !min-h-[3.125rem] shrink-0 !px-4">Cari</button>
      </form>
      <section aria-label="Daftar pengguna">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 className="section-title">{group ? groupLabel(group) : "Semua"}</h2>
          <p className="shrink-0 text-xs tabular-nums text-muted">{total} pengguna</p>
        </div>
        {search && (
          <p className="mb-3 flex items-center justify-between gap-3 text-sm text-muted">
            <span className="min-w-0 break-words">Hasil untuk “{search}”</span>
            <Link href={listHref({ group })} className="secondary !min-h-9 shrink-0 !rounded-xl !px-3 !py-1 text-xs">Hapus pencarian</Link>
          </p>
        )}
        {rows.length ? (
          <ul className="glass px-2 py-1">
            {rows.map((user) => {
              const own = userGroup(user, now);
              return (
                <li key={user.id} className={rowItemClass}>
                  <Link href={`/profil/pengguna/${user.id}`} className={rowClass}>
                    <UserInitial name={user.name} email={user.email} group={own} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{user.name ?? "Tanpa nama"}</span>
                      <span className="block truncate text-xs leading-5 text-muted">{user.email}</span>
                      <span className="block text-xs leading-5 text-muted">{sinceLabel(user.lastActiveAt, now)}</span>
                    </span>
                    {!group && <GroupPill group={own} />}
                    <Icon name="chevron" className="h-4 w-4 shrink-0 text-muted" />
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : <p className="glass p-5 text-sm leading-6 text-muted">{search ? "Tidak ada nama atau email yang cocok." : "Belum ada pengguna di kelompok ini."}</p>}
        <Pagination key={page} page={page} pages={pages} path="/profil/pengguna" params={{ status: group, cari: search }} />
      </section>
      {group && group !== "nonaktif" && counts[group] > 0 && (
        <Link href={`/profil/kirim-email?grup=${group}`} className="primary w-full"><Icon name="mail" className="h-5 w-5" />Kirim email ke kelompok ini</Link>
      )}
    </>
  );
}
