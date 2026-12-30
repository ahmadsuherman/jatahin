import type { ReactNode } from "react";
import { Announcements } from "@/features/announcements/announcements";
import { PublicHeader } from "./public-header";
import { PublicFooter } from "./public-footer";

/** Kerangka semua halaman di luar aplikasi, termasuk halaman masuk. */
export function PublicShell({ children }: {
  children: ReactNode;
}) {
  return (
    <div className="px-5 pt-[max(1.5rem,env(safe-area-inset-top))]">
      <Announcements />
      <div className="relative">
        <PublicHeader />
        <main id="main-content" className="pb-12 pt-7">{children}</main>
        <PublicFooter />
      </div>
    </div>
  );
}
