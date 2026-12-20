import { ImageResponse } from "next/og";
import { APP_NAME } from "./brand";
import type { Report } from "./optimize";

export const OG_SIZE = { width: 1200, height: 630 };

const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

// The preview card shown when a report link is pasted into chat, social media or email.
// It contains only the headline numbers, never anything personal.
export function renderOgImage(report: Report | null) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#14532d",
          color: "#ffffff",
          padding: 64,
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <svg width="72" height="72" viewBox="0 0 40 40">
            <rect width="40" height="40" rx="12" fill="#dcfce7" />
            <path
              d="M10 14l7 7 5-5 8 8"
              stroke="#14532d"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path
              d="M24 24h6v-6"
              stroke="#14532d"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
          <div style={{ display: "flex", marginLeft: 20, fontSize: 48, fontWeight: 700 }}>{APP_NAME}</div>
        </div>

        {report ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 40, color: "#bbf7d0" }}>You could save about</div>
            <div style={{ display: "flex", alignItems: "baseline", fontSize: 140, fontWeight: 800 }}>
              {money(report.annualSavings)}
              <span style={{ marginLeft: 20, fontSize: 52, fontWeight: 600, color: "#bbf7d0" }}>a year</span>
            </div>
            <div style={{ display: "flex", marginTop: 24 }}>
              <div
                style={{
                  display: "flex",
                  fontSize: 34,
                  padding: "12px 28px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.15)",
                }}
              >
                Now {money(report.currentTotal)} a month
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 34,
                  marginLeft: 20,
                  padding: "12px 28px",
                  borderRadius: 999,
                  background: "#dcfce7",
                  color: "#14532d",
                  fontWeight: 700,
                }}
              >
                After {money(report.optimisedTotal)} a month
              </div>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", fontSize: 76, fontWeight: 800, lineHeight: 1.1 }}>
            How much could you save on your AI API bill?
          </div>
        )}

        <div style={{ display: "flex", fontSize: 28, color: "#bbf7d0" }}>
          Estimates use list prices and stated assumptions.
        </div>
      </div>
    ),
    { ...OG_SIZE }
  );
}