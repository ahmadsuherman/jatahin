import { ImageResponse } from "next/og";
import { KikiArtwork } from "@/components/mascot/kiki-artwork";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        background: "#FFF0D7",
      }}
    >
      <KikiArtwork width="180" height="165" />
    </div>,
    size,
  );
}
