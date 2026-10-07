import type { ReactNode } from "react";
import { PublicHeader } from "./public-header";
import { PublicFooter } from "./public-footer";

export function PublicShell({ children, signedIn = false }: {
  children: ReactNode;
  signedIn?: boolean;
}) {
  return (
    <div className="px-5 pt-[max(1.5rem,env(safe-area-inset-top))]">
      <PublicHeader signedIn={signedIn} />
      <main id="main-content" className="py-10">{children}</main>
      <PublicFooter />
    </div>
  );
}
