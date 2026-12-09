import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "Sibelius Claussen · Design Engineer & Principal Product Designer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#ffffff",
          padding: "72px 80px",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          position: "relative",
        }}
      >
        {/* Borda decorativa refinada */}
        <div
          style={{
            position: "absolute",
            inset: "24px",
            border: "1px solid #f1f5f9",
            borderRadius: "16px",
            pointerEvents: "none",
          }}
        />

        {/* Halo luminoso suave no canto superior direito */}
        <div
          style={{
            position: "absolute",
            top: "-100px",
            right: "-100px",
            width: "500px",
            height: "500px",
            borderRadius: "9999px",
            background: "radial-gradient(circle, rgba(16, 185, 129, 0.08) 0%, transparent 70%)",
            filter: "blur(40px)",
            pointerEvents: "none",
          }}
        />

        {/* Topo: Brand / Logo e Localização */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", fontSize: "32px", letterSpacing: "-0.03em" }}>
            <span style={{ fontWeight: 700, color: "#0f172a" }}>sibelius</span>
            <span style={{ fontWeight: 400, color: "#94a3b8", marginLeft: "4px" }}>claussen</span>
            <span style={{ color: "#cbd5e1", margin: "0 16px" }}>·</span>
            <span style={{ fontSize: "18px", color: "#64748b", fontFamily: "monospace" }}>Teresópolis, RJ</span>
          </div>

          {/* Mini-mosaico decorativo de 5 quadradinhos de contribuição */}
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{ width: "14px", height: "14px", borderRadius: "3px", backgroundColor: "#e2e8f0" }} />
            <div style={{ width: "14px", height: "14px", borderRadius: "3px", backgroundColor: "#9be9a8" }} />
            <div style={{ width: "14px", height: "14px", borderRadius: "3px", backgroundColor: "#40c463" }} />
            <div style={{ width: "14px", height: "14px", borderRadius: "3px", backgroundColor: "#30a14e" }} />
            <div style={{ width: "14px", height: "14px", borderRadius: "3px", backgroundColor: "#216e39" }} />
          </div>
        </div>

        {/* Centro: Papel, Título Bicolor e Descrição */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            maxWidth: "960px",
          }}
        >
          {/* Metadata line */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontSize: "16px",
              fontFamily: "monospace",
              color: "#64748b",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            <span>Design Engineer & Principal Product Designer</span>
            <span style={{ color: "#cbd5e1" }}>·</span>
            <span>14+ anos</span>
            <span style={{ color: "#cbd5e1" }}>·</span>
            <span>SaaS, Fintech & Growth</span>
          </div>

          {/* Headline Bicolor */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: "52px",
              fontWeight: 600,
              lineHeight: 1.15,
              letterSpacing: "-0.03em",
            }}
          >
            <span style={{ color: "#0f172a" }}>14 anos desenhando produtos digitais</span>
            <span style={{ color: "#94a3b8" }}>que destravam receita e eliminam atrito.</span>
          </div>

          <p
            style={{
              fontSize: "22px",
              color: "#64748b",
              lineHeight: 1.45,
              margin: 0,
              maxWidth: "880px",
            }}
          >
            Liderança de design do diagnóstico ao código em produção. Histórico escalando conversão, retenção e design systems.
          </p>
        </div>

        {/* Rodapé: Indicadores e Link Oficial */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            paddingTop: "24px",
            borderTop: "1px solid #f1f5f9",
            fontSize: "18px",
            color: "#64748b",
            fontFamily: "monospace",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
            <span style={{ color: "#0f172a", fontWeight: 600 }}>sibeliusclaussen.com.br</span>
            <span style={{ color: "#cbd5e1" }}>·</span>
            <span>APOIA.se</span>
            <span style={{ color: "#cbd5e1" }}>·</span>
            <span>Quaddro</span>
            <span style={{ color: "#cbd5e1" }}>·</span>
            <span>Crossboard</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "9999px",
                backgroundColor: "#22c55e",
              }}
            />
            <span style={{ color: "#15803d", fontSize: "16px" }}>Ativo · GitHub & Portfólio</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
