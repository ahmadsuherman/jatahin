import type { ReactNode } from "react";
import { PublicHeader } from "./public-header";
import { PublicFooter } from "./public-footer";

export function PublicShell({ children }: {
  children: ReactNode;
}) {
  return (
    <div className="px-5 pt-[max(1.5rem,env(safe-area-inset-top))]">
      <PublicHeader />
      <main id="main-content" className="py-10">{children}</main>
      <PublicFooter />
    </div>
  );
}
