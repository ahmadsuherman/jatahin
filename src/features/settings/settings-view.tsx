import { logout } from "@/features/auth/actions";
import { TutorialTrigger } from "@/features/onboarding/tutorial-trigger";
import { SettingsGroup, SettingsLink } from "@/features/settings/settings-list";
import { appRelease } from "@/lib/app-version";
export function SettingsView({ user }: {
  user: { name: string | null; email: string; dailyReminderEnabled: boolean; apiTokenHash: string | null };
}) {
  return (
    <div className="mx-auto max-w-xl space-y-7">
      <h1 className="page-title">Pengaturan</h1>
      <section aria-label="Akun" className="flex items-center gap-4 rounded-2xl border border-line/10 bg-surface/70 p-4 shadow-glass backdrop-blur-xl">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-mascot-cream to-mascot text-2xl font-semibold text-mascot-stripe">
          {(user.name ?? user.email)[0]?.toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold">{user.name ?? "Akun Google"}</p>
          <p className="mt-0.5 truncate text-sm text-muted">{user.email}</p>
          <p className="mt-0.5 text-xs text-muted">Masuk dengan Google</p>
        </div>
      </section>
      <SettingsGroup label="Anggaran">
        <SettingsLink href="/profil/template" icon="wallet" color="green" label="Pengeluaran rutin" />
        <SettingsLink href="/tabungan" icon="piggy" color="teal" label="Tabungan" />
        <SettingsLink href="/profil/pengingat" icon="bell" color="red" label="Pengingat Kiki"
          value={user.dailyReminderEnabled ? "Aktif" : "Mati"} />
        <TutorialTrigger />
      </SettingsGroup>
      <SettingsGroup label="Integrasi">
        <SettingsLink href="/profil/akses-api" icon="key" color="gray" label="Akses API"
          value={user.apiTokenHash ? "Aktif" : "Belum aktif"} />
      </SettingsGroup>
      <SettingsGroup label="Bantuan & info">
        <SettingsLink href="/profil/masukan" icon="chat" color="blue" label="Kirim masukan" />
        <SettingsLink href="/traktir-kopi" icon="coffee" color="orange" label="Traktir kopi" />
        <SettingsLink href="/cara-pakai" icon="help" color="teal" label="Cara pakai" />
        <SettingsLink href="/kebijakan-privasi" icon="shield" color="indigo" label="Kebijakan Privasi" />
        <SettingsLink href="/changelog" icon="sparkle" color="gray" label="Pembaruan" value={appRelease.version ?? "Pengembangan"} />
      </SettingsGroup>
      <form action={logout}>
        <input type="hidden" name="intent" value="logout" />
        <button className="flex min-h-[52px] w-full items-center justify-center rounded-2xl border border-line/10 bg-surface/70 text-[15px] font-medium text-danger shadow-glass backdrop-blur-xl transition-colors hover:bg-danger/10 focus-visible:outline-danger">
          Keluar dari akun
        </button>
      </form>
      <p className="px-4 text-center text-xs leading-5 text-muted">
        Tanggal dan pergantian hari mengikuti Waktu Indonesia Barat (WIB).
      </p>
    </div>
  );
}
