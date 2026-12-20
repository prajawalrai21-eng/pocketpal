"use client";

import { useState, type FormEvent } from "react";
import { SPEND_BANDS, leadSchema } from "../lib/leadSchema";
import type { WorkloadInput } from "../lib/schema";
import type { Verdict } from "../lib/optimize";

const INPUT_CLASS = "mt-1 w-full rounded border border-gray-400 bg-white px-3 py-2 text-gray-900";

export default function LeadForm({
  lines,
  verdict,
  alreadyEfficient,
}: {
  lines: WorkloadInput["lines"];
  verdict: Verdict;
  alreadyEfficient: boolean;
}) {
  // Small savings get a price-drop alert; everyone else can ask Meterline to get in touch.
  const kind = verdict === "small_savings" || alreadyEfficient ? "price_alert" : "contact";

  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [reportId, setReportId] = useState("");
  const [emailStatus, setEmailStatus] = useState<"sent" | "limited" | "failed">("failed");
  const [message, setMessage] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage("");

    const lead = {
      email,
      company: company.trim() || undefined,
      role: role.trim() || undefined,
      spendBand: spendBand || undefined,
      kind,
      website,
    };
    const check = leadSchema.safeParse(lead);
    if (!check.success) {
      setMessage(check.error.issues[0]?.message ?? "Please check your details.");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead, lines }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        reportId?: string;
        emailStatus?: "sent" | "limited" | "failed";
      };
      if (!res.ok || !data.ok) {
        setStatus("idle");
        setMessage(data.error ?? "Sorry, something went wrong. Please try again.");
        return;
      }
      setReportId(data.reportId ?? "");
      setEmailStatus(data.emailStatus ?? "failed");
      setStatus("done");
    } catch {
      setStatus("idle");
      setMessage("Sorry, we could not reach the server. Please try again.");
    }
  }

  if (status === "done") {
    return (
      <section role="status" className="mt-10 rounded-lg border border-green-800 bg-green-50 p-5">
        <h2 className="text-lg font-semibold text-gray-900">Thank you</h2>
        <p className="mt-2 text-gray-800">
          {kind === "price_alert"
            ? "We will email you when model prices change in a way that matters for your setup."
            : "Meterline has your details and will be in touch about these savings."}{" "}
          {emailStatus === "sent"
            ? "We have also emailed you a link to your report."
            : emailStatus === "limited"
              ? "We have already emailed this address today, so we did not send another. Your details are saved."
              : "We could not send a confirmation email just now, but your details are saved."}
        </p>
        {reportId && (
          <p className="mt-2">
            <a href={`/r/${reportId}`} className="text-blue-800 underline">
              Open your shareable report
            </a>
          </p>
        )}
      </section>
    );
  }

  return (
    <section aria-labelledby="lead-heading" className="mt-10 rounded-lg border border-gray-300 p-5">
      <h2 id="lead-heading" className="text-lg font-semibold text-gray-900">
        {kind === "price_alert" ? "Tell me when prices drop" : "Talk to Meterline about these savings"}
      </h2>
      <p className="mt-1 text-sm text-gray-700">
        {kind === "price_alert"
          ? "Leave your email and we will let you know when cheaper options appear."
          : "Leave your email and Meterline will contact you about turning these savings into a plan."}{" "}
        Only the email is required. We keep your details private and they are never shown on a shared report.
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="lead-email" className="block text-sm font-medium text-gray-900">
            Email
          </label>
          <input
            id="lead-email"
            type="email"
            autoComplete="email"
            className={INPUT_CLASS}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-describedby="lead-message"
          />
        </div>
        <div>
          <label htmlFor="lead-company" className="block text-sm font-medium text-gray-900">
            Company (optional)
          </label>
          <input
            id="lead-company"
            type="text"
            autoComplete="organization"
            className={INPUT_CLASS}
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="lead-role" className="block text-sm font-medium text-gray-900">
            Your role (optional)
          </label>
          <input
            id="lead-role"
            type="text"
            autoComplete="organization-title"
            className={INPUT_CLASS}
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="lead-spend" className="block text-sm font-medium text-gray-900">
            Monthly AI spend (optional)
          </label>
          <select
            id="lead-spend"
            className={INPUT_CLASS}
            value={spendBand}
            onChange={(e) => setSpendBand(e.target.value)}
          >
            <option value="">Prefer not to say</option>
            {SPEND_BANDS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        {/* Honeypot: hidden from people and screen readers, but bots fill it in. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="lead-website">Leave this empty</label>
          <input
            id="lead-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={status === "sending"}
            className="rounded bg-blue-700 px-5 py-2 text-sm font-semibold text-white disabled:bg-gray-500"
          >
            {status === "sending" ? "Sending..." : kind === "price_alert" ? "Notify me" : "Contact me"}
          </button>
          <p id="lead-message" role="alert" className="mt-2 text-sm text-red-700">
            {message}
          </p>
        </div>
      </form>
    </section>
  );
}