import Link from "@/components/ui/app-link";
import type { ReactNode } from "react";
import { Announcements } from "@/features/announcements/announcements";
import { brand } from "@/lib/brand";
import { BrandLogo } from "@/components/brand/brand-logo";
import { KikiProvider } from "@/components/mascot/kiki-provider";
import { ThemeToggle } from "./theme-provider";
import { BottomNav, type TodayProgress } from "./bottom-nav";
import { OnboardingProvider } from "@/features/onboarding/onboarding-provider";
import { SupportButton } from "@/features/support/support-button";
export function AppShell({
  children,
  initialTutorialOpen,
  today,
}: {
  children: ReactNode;
  initialTutorialOpen: boolean;
  today?: TodayProgress;
}) {
  return (
    <KikiProvider>
      <OnboardingProvider initialOpen={initialTutorialOpen}>
        <div className="px-5 pb-[calc(8rem+env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))]">
          <Announcements />
          <div className="relative">
            <header className="mb-7 flex items-center justify-between gap-3">
              <Link
                href="/beranda"
                aria-label={`${brand.name}, beranda`}
                className="flex items-center gap-2.5 text-ink"
              >
                <BrandLogo />
              </Link>
              <div className="flex shrink-0 items-center gap-2">
                <SupportButton compact />
                <ThemeToggle />
              </div>
            </header>
            <main id="main-content">{children}</main>
          </div>
          <BottomNav today={today} />
        </div>
      </OnboardingProvider>
    </KikiProvider>
  );
}
