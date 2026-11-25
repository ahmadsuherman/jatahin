import type { Metadata } from "next";
import AppLink from "@/components/ui/app-link";
import { privateRobots } from "@/lib/seo";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/server/db";
import { authIsConfigured } from "@/lib/env";
import { googleSignIn } from "@/features/auth/actions";
import { BrandLogo } from "@/components/brand/brand-logo";
import { KikiMascot } from "@/components/mascot/kiki-mascot";
import { ThemeToggle } from "@/components/shell/theme-provider";
import { PublicFooter } from "@/features/public/public-footer";
import { SupportButton } from "@/features/support/support-button";
export const metadata: Metadata = {
  title: "Masuk",
  robots: { ...privateRobots, follow: true },
};
export const dynamic = "force-dynamic";
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const configured = authIsConfigured();
  // Arahkan ke Beranda hanya jika akunnya masih ada. Cookie sesi untuk akun
  // yang sudah dihapus akan membuat /masuk dan /beranda saling mengalihkan.
  const userId = configured ? (await auth())?.user.id : undefined;
  if (userId && (await db.user.findUnique({ where: { id: userId }, select: { id: true } })))
    redirect("/beranda");
  const { error } = await searchParams;
  return (
    <div className="flex min-h-dvh flex-col px-5 pt-[max(1.5rem,env(safe-area-inset-top))]">
      <header className="flex items-center justify-between gap-3">
        <BrandLogo />
        <div className="flex shrink-0 items-center gap-2">
          <SupportButton compact />
          <ThemeToggle />
        </div>
      </header>
      <main id="main-content" className="flex flex-1 flex-col gap-6 py-8">
        <section>
          <span className="eyebrow inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Sedikit lebih teratur, setiap hari
          </span>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.06] tracking-[-.065em]">
            Hari ini cukup.
            <br />
            <span className="text-accent">Besok tetap aman.</span>
          </h1>
          <p className="mt-4 text-sm leading-6 text-muted">
            Dari uang yang kamu punya, beri setiap rupiah tempatnya. Atur pengeluaran rutin,
            catat yang terpakai, dan tahu kapan masih ada ruang.
          </p>
        </section>
        <KikiMascot welcome />
        <section className="glass relative overflow-hidden p-6">
          <h2 className="text-2xl font-semibold tracking-tight">
            Mulai dari jatahmu.
          </h2>
          <p className="mb-5 mt-3 text-sm leading-6 text-muted">
            Masuk untuk membuat rencana pertamamu. Cukup akun Google, tanpa
            password baru.
          </p>
          <form action={googleSignIn}>
            <input type="hidden" name="intent" value="google" />
            <button
              disabled={!configured}
              className="flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl border border-line/15 bg-surface/80 text-sm font-semibold transition-colors hover:bg-surface"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22 12.2c0-.7-.1-1.4-.2-2.2H12v4.2h5.6c-.3 1.3-1 2.4-2.1 3.1v2.6h3.4c2-1.8 3.1-4.4 3.1-7.7Z"
                />
                <path
                  fill="#34A853"
                  d="M12 22c2.8 0 5.2-.9 6.9-2.5l-3.4-2.6c-.9.6-2.1.9-3.5.9-2.7 0-5-1.8-5.8-4.3H2.7v2.7A10.4 10.4 0 0 0 12 22Z"
                />
                <path
                  fill="#FBBC05"
                  d="M6.2 13.5a6.4 6.4 0 0 1 0-3V7.8H2.7a10 10 0 0 0 0 8.4Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 6.2c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 2.7 7.8l3.5 2.7C7 8 9.3 6.2 12 6.2Z"
                />
              </svg>
              Masuk dengan Google
            </button>
          </form>
          {(!configured || error) && (
            <p role="status" className="mt-4 text-sm text-muted">
              {configured
                ? "Belum berhasil masuk. Silakan coba kembali."
                : "Masuk belum tersedia. Silakan coba lagi nanti."}
            </p>
          )}
          <p className="mt-5 text-center text-xs leading-5 text-muted">
            Catatan pribadi, tersimpan untukmu.
            <AppLink
              href="/kebijakan-privasi"
              className="mt-1 block text-accent underline underline-offset-4"
            >
              Baca Kebijakan Privasi
            </AppLink>
          </p>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
