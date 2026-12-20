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
          background: "#0f172a",
          color: "#ffffff",
          padding: 64,
        }}
      >
        <div style={{ display: "flex", fontSize: 36, color: "#93c5fd" }}>{APP_NAME}</div>
        {report ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 40, color: "#cbd5e1" }}>Potential savings</div>
            <div style={{ display: "flex", fontSize: 120, fontWeight: 700, color: "#4ade80" }}>
              {money(report.annualSavings)} a year
            </div>
            <div style={{ display: "flex", fontSize: 40, marginTop: 16, color: "#e2e8f0" }}>
              {money(report.currentTotal)} a month down to {money(report.optimisedTotal)}
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", fontSize: 72, fontWeight: 700 }}>
            How much could you save on AI API bills?
          </div>
        )}
        <div style={{ display: "flex", fontSize: 28, color: "#94a3b8" }}>
          Estimates use list prices and stated assumptions.
        </div>
      </div>
    ),
    { ...OG_SIZE }
  );
}