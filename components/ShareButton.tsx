"use client";

import { useState } from "react";
import type { WorkloadInput } from "../lib/schema";

export default function ShareButton({ lines }: { lines: WorkloadInput["lines"] }) {
  const [status, setStatus] = useState<"idle" | "saving" | "done">("idle");
  const [url, setUrl] = useState("");
  const [message, setMessage] = useState("");

  async function create() {
    setStatus("saving");
    setMessage("");
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines }),
      });
      const data = (await res.json()) as { reportId?: string; error?: string };
      if (!res.ok || !data.reportId) {
        setStatus("idle");
        setMessage(data.error ?? "Sorry, we could not create the link.");
        return;
      }
      setUrl(`${window.location.origin}/r/${data.reportId}`);
      setStatus("done");
    } catch {
      setStatus("idle");
      setMessage("Sorry, we could not reach the server.");
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Link copied.");
    } catch {
      setMessage("Could not copy. Select the link and copy it by hand.");
    }
  }

  return (
    <section aria-labelledby="share-heading" className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200 sm:p-6">
      <h2 id="share-heading" className="text-xl font-bold text-stone-900">
        Share this report
      </h2>
      <p className="mt-1 text-sm text-stone-700">
        Make a public link to these results. It never includes an email address or company name.
      </p>

      {status !== "done" ? (
        <button
          type="button"
          onClick={create}
          disabled={status === "saving"}
          className="mt-4 rounded-full border border-stone-400 bg-white px-5 py-2.5 text-sm font-medium text-stone-900 hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-800 disabled:bg-stone-200"
        >
          {status === "saving" ? "Creating link..." : "Create shareable link"}
        </button>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label htmlFor="share-url" className="sr-only">
            Shareable link
          </label>
          <input
            id="share-url"
            readOnly
            value={url}
            onFocus={(e) => e.currentTarget.select()}
            className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700/30"
          />
          <button
            type="button"
            onClick={copy}
            className="rounded-full bg-green-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-800"
          >
            Copy link
          </button>
        </div>
      )}
      <p role="status" aria-live="polite" className="mt-2 text-sm text-stone-800">
        {message}
      </p>
    </section>
  );
}