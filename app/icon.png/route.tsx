import { ImageResponse } from "next/og";

export const dynamic = "force-static";

const size = { width: 64, height: 64 };

// Generated favicon: a green `$_` prompt on a dark terminal background.
export function GET() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0d1117",
        color: "#3fb950",
        fontSize: 40,
        fontWeight: 700,
        fontFamily: "monospace",
      }}
    >
      $_
    </div>,
    size,
  );
}
