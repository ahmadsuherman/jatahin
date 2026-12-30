import type { Metadata, Viewport } from "next";
import { brand } from "@/lib/brand";
import { siteMetadata } from "@/lib/seo";
import { IBM_Plex_Sans, Inter, Manrope, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/shell/theme-provider";
import { MeshBackground } from "@/components/shell/mesh-background";
import "./globals.css";
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
// Hanya diunduh saat dipilih di Tampilan; halaman biasa tetap memuat Inter saja.
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap", preload: false });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap", preload: false });
const plex = IBM_Plex_Sans({ subsets: ["latin"], variable: "--font-plex", display: "swap", preload: false });
const fonts = [inter, manrope, jakarta, plex].map((font) => font.variable).join(" ");
export const metadata: Metadata = siteMetadata;
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F3F0E8",
};
// Dijalankan sebelum halaman tergambar agar tampilan pilihan pengguna tidak berkedip.
const themeScript = `(function(){var r=document.documentElement,d=matchMedia('(prefers-color-scheme: dark)').matches;try{var s=localStorage,t=s.getItem('${brand.themeKey}')||s.getItem('${brand.legacyThemeKey}');if(t)s.setItem('${brand.themeKey}',t);d=t==='dark'||(t!=='light'&&d);var a=JSON.parse(s.getItem('${brand.appearanceKey}')||'{}');if(a.font)r.dataset.font=a.font;if(a.size)r.dataset.size=a.size;if(a.corner)r.dataset.corner=a.corner;if(a.calm)r.dataset.calm='';if(a.festive===false)r.dataset.plain='';if(a.css){var e=document.createElement('style');e.id='${brand.appearanceKey}';e.textContent=a.css;document.head.append(e)}}catch(e){}r.classList.toggle('dark',d)})()`;
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${fonts} min-h-dvh`}>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-canvas focus:p-3"
        >
          Langsung ke konten
        </a>
        <ThemeProvider>
          <MeshBackground />
          <div className="app-frame">{children}</div>
        </ThemeProvider>
      </body>
    </html>
  );
}
