import { brand } from "@/lib/brand";
import { KikiMark } from "./kiki-mark";

export function BrandLogo() {
  return (
    <span className="flex items-center gap-2.5 text-ink">
      <KikiMark className="h-10 w-10 shrink-0" />
      <span className="text-xl font-semibold tracking-tight">
        {brand.wordmark}
        <span className="text-accent">.</span>
      </span>
    </span>
  );
}
