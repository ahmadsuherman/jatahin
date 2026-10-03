import type { Metadata, Viewport } from "next";
import { brand } from "@/lib/brand";
import { siteMetadata } from "@/lib/seo";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/shell/theme-provider";
import { MeshBackground } from "@/components/shell/mesh-background";
import "./globals.css";
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
export const metadata: Metadata = siteMetadata;
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F3F0E8",
};
const themeScript = `(function(){try{var t=localStorage.getItem('${brand.themeKey}')||localStorage.getItem('jatahku-theme');if(t)localStorage.setItem('${brand.themeKey}',t);document.documentElement.classList.toggle('dark',t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))}catch(e){document.documentElement.classList.toggle('dark',matchMedia('(prefers-color-scheme: dark)').matches)}})()`;
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${inter.variable} min-h-dvh`}>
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
