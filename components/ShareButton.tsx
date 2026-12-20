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
    <section aria-labelledby="share-heading" className="mt-10 rounded-lg border border-gray-300 p-5">
      <h2 id="share-heading" className="text-lg font-semibold text-gray-900">
        Share this report
      </h2>
      <p className="mt-1 text-sm text-gray-700">
        Make a public link to these results. It never includes an email address or company name.
      </p>

      {status !== "done" ? (
        <button
          type="button"
          onClick={create}
          disabled={status === "saving"}
          className="mt-3 rounded border border-gray-500 px-4 py-2 text-sm font-medium text-gray-900 disabled:bg-gray-200"
        >
          {status === "saving" ? "Creating link..." : "Create shareable link"}
        </button>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label htmlFor="share-url" className="sr-only">
            Shareable link
          </label>
          <input
            id="share-url"
            readOnly
            value={url}
            onFocus={(e) => e.currentTarget.select()}
            className="min-w-0 flex-1 rounded border border-gray-400 bg-white px-3 py-2 text-sm text-gray-900"
          />
          <button
            type="button"
            onClick={copy}
            className="rounded bg-gray-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Copy link
          </button>
        </div>
      )}
      <p role="status" aria-live="polite" className="mt-2 text-sm text-gray-800">
        {message}
      </p>
    </section>
  );
}