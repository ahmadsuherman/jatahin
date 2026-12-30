"use client";
import { usePathname } from "next/navigation";
import AppLink from "@/components/ui/app-link";

const pages = [["/", "Utama"], ["/tentang", "Tentang"], ["/cara-pakai", "Cara pakai"], ["/masuk", "Masuk"]] as const;

export function PublicNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Halaman Jatahin" className="mt-5 flex gap-2">
      {pages.map(([href, label]) => (
        <AppLink key={href} href={href} aria-current={pathname === href ? "page" : undefined}
          className="tile choice flex min-h-11 flex-auto items-center justify-center whitespace-nowrap !rounded-xl px-1.5 text-[min(0.75rem,3.7vw)] font-semibold">
          {label}
        </AppLink>
      ))}
    </nav>
  );
}
