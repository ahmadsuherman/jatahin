import type { IconName } from "@/components/ui/icon";
import AppLink from "@/components/ui/app-link";
import { Icon } from "@/components/ui/icon";
import type { FestiveEvent } from "@/domain/events";
import { EventBackdrop, EventGreeting } from "@/features/events/event-backdrop";
import { AppPreview } from "./app-preview";
import { JatahCalculator } from "./jatah-calculator";
import { IconBadge, LinkTile, PhoneFrame, SectionHeading, StartCard, type Tone } from "./public-ui";

const features: readonly [icon: IconName, tone: Tone, title: string, text: string][] = [
  ["calendar", "accent", "Rutin terjadwal", "Harian atau tanggal tiap bulan."],
  ["piggy", "amber", "Nabung terarah", "Jatah nabung dihitung tiap hari."],
  ["bell", "amber", "Diingatkan Kiki", "Setiap hari pukul 12.00 WIB."],
  ["palette", "accent", "Sesuai seleramu", "Atur warna, huruf, dan sudut."],
];

export function LandingPage({ event }: { event: FestiveEvent | null }) {
  return (
    <>
    <EventBackdrop event={event} belowNav />
    <div className="space-y-14">
      <section aria-labelledby="jatahin-title">
        <EventGreeting event={event} />
        <p className={`eyebrow ${event ? "event-instead" : ""}`}>Jatah harian untuk setiap kebutuhan</p>
        <h1 id="jatahin-title" className="mt-4 text-[min(2.25rem,10vw)] font-semibold leading-[1.08] tracking-[-.055em]">
          Jatahin.<br />
          Atur jatah hari ini,<br />
          <span className="text-accent">lebih tenang besok.</span>
        </h1>
        <p className="mt-4 text-sm leading-6 text-muted">
          Rencanakan pengeluaran, nabung untuk tujuanmu, dan lihat jatah amanmu setiap hari.
        </p>
        <AppLink href="/masuk" className="primary mt-6 w-full">
          Mulai mengatur jatah <Icon name="arrow" className="h-4 w-4" />
        </AppLink>
        <p className="mt-4 text-center text-xs text-muted">Masuk dengan Google. Tidak terhubung ke rekening bank.</p>
        <div className="phone-stage">
          <PhoneFrame image="tabungan" alt="Contoh halaman Tabungan Jatahin dengan total terkumpul dan jatah nabung hari ini." className="phone-back" />
          <PhoneFrame image="saldo" alt="Contoh Beranda Jatahin dengan jatah aman per hari dan saldo tersisa." priority className="phone-front" />
        </div>
      </section>
      <section aria-labelledby="coba-hitung" className="space-y-5">
        <SectionHeading id="coba-hitung" title="Coba hitung jatahmu.">Geser angkanya. Tidak perlu masuk, tidak ada yang disimpan.</SectionHeading>
        <JatahCalculator />
      </section>
      <section aria-labelledby="cara-kerja">
        <SectionHeading id="cara-kerja" title="Empat langkah, lebih terarah." />
        <AppPreview />
      </section>
      <section aria-labelledby="fitur" className="space-y-5">
        <SectionHeading id="fitur" title="Dibuat untuk dipakai setiap hari." />
        <ul className="grid grid-cols-2 gap-3">
          {features.map(([icon, tone, title, text]) => (
            <li key={title} className="glass reveal p-4">
              <IconBadge icon={icon} tone={tone} />
              <h3 className="mt-3 text-sm font-semibold leading-5">{title}</h3>
              <p className="mt-1 text-xs leading-5 text-muted">{text}</p>
            </li>
          ))}
        </ul>
        <LinkTile href="/tentang" icon="book" label="Tentang Jatahin" note="Kenali periode jatah dan rumusnya" />
      </section>
      <StartCard />
    </div>
    </>
  );
}
