import { ImageResponse } from "next/og";
import { KikiArtwork } from "@/components/mascot/kiki-artwork";
import { brand } from "@/lib/brand";

export const alt = "Jatahin — Atur budget harian, tenang sampai gajian";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#F3F0E8",
        color: "#193A32",
        padding: "64px 80px",
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 38,
          fontWeight: 700,
          color: "#24765E",
        }}
      >
        {brand.wordmark}.
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 62,
            fontWeight: 700,
            lineHeight: 1.12,
            letterSpacing: "-3px",
          }}
        >
          <span>Hari ini cukup.</span>
          <span style={{ color: "#24765E" }}>Besok tetap aman.</span>
        </div>
        <KikiArtwork width="300" height="275" />
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 28,
          borderTop: "1px solid #B7C6BD",
          paddingTop: 28,
        }}
      >
        Budget harian · Pengeluaran rutin · Jatah sampai gajian
      </div>
    </div>,
    size,
  );
}
