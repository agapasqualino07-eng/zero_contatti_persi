import { ImageResponse } from "next/og";
import { offer, siteConfig } from "@/lib/site-config";

export const alt = `${siteConfig.name}: risposta in ${offer.responseMinutes} minuti, 7 giorni su 7`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#0f1720",
          color: "#f7f5f0",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, color: "#f2b134", marginBottom: 32 }}>
          Per concessionarie e rivenditori auto · Catania
        </div>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 700, lineHeight: 1.05 }}>
          {siteConfig.name}
        </div>
        <div style={{ display: "flex", fontSize: 38, marginTop: 28, color: "#cfd6de" }}>
          {`Risposta in ${offer.responseMinutes} minuti, 7 giorni su 7. Audit gratuito di ${offer.auditDays} giorni.`}
        </div>
      </div>
    ),
    { ...size }
  );
}
