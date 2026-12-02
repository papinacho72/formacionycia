import { ImageResponse } from "next/og";

export const alt =
  "Formación&cia · Comunidad tech, prácticas y formación aplicada en IA en la Sierra Oeste de Madrid";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "linear-gradient(135deg, #090d16 0%, #0f172a 45%, #1e293b 100%)",
          color: "#ffffff",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 72,
              height: 72,
              borderRadius: 20,
              background: "#f97316",
              color: "#0f172a",
              fontSize: 44,
              fontFamily: "Georgia, serif",
            }}
          >
            &amp;
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 42, fontWeight: 700, display: "flex" }}>
              Formación<span style={{ color: "#f97316" }}>&amp;</span>cia
            </div>
            <div
              style={{
                fontSize: 18,
                letterSpacing: 6,
                textTransform: "uppercase",
                color: "#94a3b8",
                fontFamily: "Helvetica, Arial, sans-serif",
              }}
            >
              Sierra Oeste · Madrid
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 68, lineHeight: 1.05, maxWidth: 940, fontWeight: 700 }}>
            Tu carrera tech y tu salto en IA empiezan aquí
          </div>
          <div
            style={{
              fontSize: 26,
              color: "#94a3b8",
              fontFamily: "Helvetica, Arial, sans-serif",
              maxWidth: 880,
            }}
          >
            Comunidad, prácticas y formación aplicada en Valdemorillo y la Sierra Oeste de Madrid.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: 14,
            fontFamily: "Helvetica, Arial, sans-serif",
            fontSize: 20,
            color: "#94a3b8",
          }}
        >
          <span>Prácticas junior</span>
          <span>·</span>
          <span>Eventos gratuitos</span>
          <span>·</span>
          <span>Rutas de IA</span>
          <span>·</span>
          <span>Comunidad</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
