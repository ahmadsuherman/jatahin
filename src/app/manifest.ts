import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Jatahin",
    short_name: "Jatahin",
    description: "Atur budget harian, tenang sampai gajian bersama Kiki.",
    lang: "id-ID",
    start_url: "/beranda",
    scope: "/",
    display: "standalone",
    background_color: "#F3F0E8",
    theme_color: "#24765E",
    icons: [
      { src: "/icons/jatahin-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/jatahin-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
