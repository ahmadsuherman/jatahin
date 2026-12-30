import { KikiMoodIcon } from "@/components/mascot/kiki-head";
import { SupportButton } from "./support-button";

export function SupportCard() {
  return (
    <section aria-label="Dukung Jatahin" className="rounded-panel border border-amber/20 bg-amber/5 p-5">
      <div className="flex items-center gap-3">
        <KikiMoodIcon mood="love" size={48} className="shrink-0" />
        <h2 className="font-semibold">Bantu Jatahin terus berkembang</h2>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted">
        Kalau merasa terbantu, boleh traktir kopi untuk menemani pengembangan Jatahin.
      </p>
      <div className="mt-4"><SupportButton /></div>
      <p className="mt-3 text-xs text-muted">Sukarela, sesuai jatahmu.</p>
    </section>
  );
}
