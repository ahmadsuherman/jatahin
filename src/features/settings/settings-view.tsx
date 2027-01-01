import { Icon } from "@/components/ui/icon";
import { logout } from "@/features/auth/actions";
import { TutorialTrigger } from "@/features/onboarding/tutorial-trigger";
import { SettingsGroup, SettingsKey, SettingsLink, StatusPill } from "@/features/settings/settings-list";
import { appRelease } from "@/lib/app-version";

export function SettingsView({ user, admin }: {
  admin: boolean;
  user: { name: string | null; email: string; dailyReminderEnabled: boolean; apiTokenHash: string | null };
}) {
  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm text-muted">Atur Jatahin sesuai kebiasaanmu</p>
        <h1 className="page-title mt-1">Pengaturan</h1>
      </header>
      <section aria-label="Akun" className="hero-card flex items-center gap-4">
        <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-mascot-cream text-2xl font-semibold text-mascot-stripe">
          {(user.name ?? user.email)[0]?.toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-xl font-semibold tracking-tight">{user.name ?? "Akun Google"}</p>
          <p className="mt-0.5 truncate text-sm text-hero-muted">{user.email}</p>
          <p className="mt-0.5 text-xs text-hero-muted">Masuk dengan Google</p>
        </div>
      </section>
      <section aria-label="Anggaran">
        <h2 className="section-title mb-3">Anggaran</h2>
        <div className="grid grid-cols-2 gap-3">
          <SettingsKey href="/profil/template" icon="wallet" tone="accent" label="Pengeluaran rutin" note="Target harianmu" />
          <SettingsKey href="/tabungan" icon="piggy" tone="amber" label="Tabungan" note="Target dan setoran" />
        </div>
      </section>
      {admin && (
        <SettingsGroup label="Admin">
          <SettingsLink href="/profil/pengguna" icon="users" label="Pengguna" note="Aktif, jarang aktif, dan nonaktif" />
          <SettingsLink href="/profil/kirim-email" icon="mail" tone="amber" label="Kirim email" note="Pengingat, ucapan, dan kabar" />
          <SettingsLink href="/profil/pengumuman" icon="megaphone" tone="amber" label="Pengumuman" note="Teks berjalan di semua halaman" />
          <SettingsLink href="/profil/kirim-notifikasi" icon="bell" label="Kirim notifikasi" note="Ke pengguna Pengingat Kiki" />
          <SettingsLink href="/profil/hari-besar" icon="sparkle" label="Hiasan hari besar" note="Latar di Beranda dan halaman utama" />
        </SettingsGroup>
      )}
      <SettingsGroup label="Aplikasi">
        <SettingsLink href="/profil/tampilan" icon="palette" label="Tampilan" note="Mode, warna, huruf, dan sudut" />
      </SettingsGroup>
      <SettingsGroup label="Kiki">
        <SettingsLink href="/profil/pengingat" icon="bell" tone="amber" label="Pengingat Kiki" note="Setiap hari, 12.00 WIB"
          value={<StatusPill active={user.dailyReminderEnabled}>{user.dailyReminderEnabled ? "Aktif" : "Mati"}</StatusPill>} />
        <TutorialTrigger />
      </SettingsGroup>
      <SettingsGroup label="Bantuan & info">
        <SettingsLink href="/cara-pakai" icon="help" label="Cara pakai" />
        <SettingsLink href="/profil/masukan" icon="chat" label="Kirim masukan" />
        <SettingsLink href="/traktir-kopi" icon="coffee" tone="amber" label="Traktir kopi" />
        <SettingsLink href="/changelog" icon="sparkle" tone="neutral" label="Pembaruan"
          value={<span className="text-xs font-medium text-muted">{appRelease.version ?? "Pengembangan"}</span>} />
        <SettingsLink href="/kebijakan-privasi" icon="shield" tone="neutral" label="Kebijakan Privasi" />
      </SettingsGroup>
      <SettingsGroup label="Integrasi">
        <SettingsLink href="/profil/akses-api" icon="key" tone="neutral" label="Akses API" note="Baca data dari aplikasi lain"
          value={<StatusPill active={Boolean(user.apiTokenHash)}>{user.apiTokenHash ? "Aktif" : "Mati"}</StatusPill>} />
      </SettingsGroup>
      <form action={logout}>
        <input type="hidden" name="intent" value="logout" />
        <button className="secondary danger-key !min-h-12 w-full">
          <Icon name="logout" className="h-5 w-5" />
          Keluar dari akun
        </button>
      </form>
      <p className="text-center text-xs leading-5 text-muted">
        Tanggal dan pergantian hari mengikuti Waktu Indonesia Barat (WIB).
      </p>
    </div>
  );
}
