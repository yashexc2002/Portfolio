import { ImageResponse } from "next/og";

export const OG_SIZE = {
  width: 1200,
  height: 630,
};

interface RenderOgOptions {
  title: string;
  subtitle: string;
  badge?: string;
}

export function renderComicOgImage({
  title,
  subtitle,
  badge = "Yash Oberoi",
}: RenderOgOptions): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #020203 0%, #08090B 56%, #020203 100%)",
          color: "#F2F2EF",
          padding: "58px 64px",
          border: "1px solid rgba(242, 242, 239, 0.12)",
        }}
      >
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
              alignItems: "center",
              backgroundColor: "#101114",
              color: "#F2F2EF",
              border: "1px solid rgba(242, 242, 239, 0.18)",
              borderRadius: "6px",
              padding: "10px 22px",
              fontSize: 24,
              fontWeight: 600,
            }}
          >
            {badge}
          </div>
          <div
            style={{
              display: "flex",
              backgroundColor: "#101114",
              color: "#E9EDF3",
              border: "1px solid rgba(242, 242, 239, 0.14)",
              borderRadius: "6px",
              padding: "10px 22px",
              fontSize: 22,
              fontWeight: 500,
            }}
          >
            Web Developer
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#101114",
            border: "1px solid rgba(242, 242, 239, 0.14)",
            borderRadius: "6px",
            boxShadow: "0 0 40px rgba(242, 242, 239, 0.05), 0 24px 56px rgba(2, 2, 3, 0.72)",
            padding: "46px 50px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 68,
              fontWeight: 600,
              color: "#F2F2EF",
              lineHeight: 1.06,
              letterSpacing: "-0.02em",
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 26,
              color: "rgba(242, 242, 239, 0.72)",
              marginTop: "18px",
              lineHeight: 1.4,
            }}
          >
            {subtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 20,
            color: "rgba(242, 242, 239, 0.68)",
          }}
        >
          <span>Yash Oberoi</span>
          <span>Portfolio</span>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
    },
  );
}
