import AppLink from "@/components/ui/app-link";
import { KikiMotionArtwork } from "@/components/mascot/kiki-motion-artwork";
import { Icon } from "@/components/ui/icon";
import { AppPreview } from "./app-preview";

export function LandingPage() {
  return (
    <>
      <section aria-labelledby="jatahin-title">
        <p className="eyebrow">Jatah harian untuk setiap kebutuhan</p>
        <h1 id="jatahin-title" className="mt-5 text-4xl font-semibold leading-[1.1] tracking-[-.055em]">
          Jatahin.<br />
          Atur jatah hari ini,<br />
          <span className="text-accent">lebih tenang besok.</span>
        </h1>
        <div className="mt-4 flex items-center gap-3">
          <p className="flex-1 text-sm leading-6 text-muted">
            Rencanakan pengeluaran, nabung untuk tujuanmu, centang yang sudah dibayar, dan lihat jatah amanmu bersama Kiki.
          </p>
          <KikiMotionArtwork pose="ready" className="h-20 w-20 shrink-0" />
        </div>
        <AppLink href="/masuk" className="primary mt-5 w-full">
          Mulai mengatur jatah <Icon name="arrow" className="h-4 w-4" />
        </AppLink>
        <p className="mt-3 text-center text-xs text-muted">Masuk dengan Google. Tidak terhubung ke rekening bank.</p>
      </section>
      <section aria-labelledby="cara-kerja" className="mt-9 border-t border-line/15 pt-7">
        <h2 id="cara-kerja" className="text-2xl font-semibold tracking-tight">Tiga langkah, lebih terarah.</h2>
        <p className="mt-2 text-xs text-muted">Contoh tampilan aplikasi</p>
        <AppPreview />
      </section>
      <div className="mt-7 flex items-center justify-between gap-4 border-t border-line/15 pt-5 text-sm">
        <p className="text-muted">Masih ingin tahu lebih lanjut?</p>
        <AppLink href="/tentang" className="inline-flex min-h-11 shrink-0 items-center gap-1 font-semibold text-accent">
          Tentang Jatahin <Icon name="chevron" className="h-4 w-4" />
        </AppLink>
      </div>
    </>
  );
}
