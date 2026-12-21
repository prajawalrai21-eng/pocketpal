import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ResultsView from "../../../components/ResultsView";
import { getDb } from "../../../lib/db";
import { getReport } from "../../../lib/reports";
import { APP_NAME } from "../../../lib/brand";

export const metadata: Metadata = {
  title: `AI cost savings report | ${APP_NAME}`,
  description: "An estimate of how much a team could save on LLM API costs, with the assumptions shown.",
  openGraph: {
    title: "AI cost savings report",
    description: "An estimate of how much a team could save on LLM API costs.",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "AI cost savings report" },
  robots: { index: false }, // report links are shareable, not meant for search results
};

export default function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="min-h-screen bg-stone-100">
      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
        <header className="rounded-3xl bg-green-900 px-6 py-8 text-white sm:px-10 sm:py-10">
          <p className="inline-block rounded-full bg-white/15 px-3 py-1 text-sm font-medium text-green-50">
            Shared report
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">AI cost savings report</h1>
          <p className="mt-2 text-green-100">
            This report was created with {APP_NAME}. It shows no personal details.
          </p>
        </header>
        <div className="mt-6">
          <Suspense fallback={<p className="text-stone-700">Loading report...</p>}>
            <ReportBody params={params} />
          </Suspense>
        </div>
        <p className="mt-8">
          <Link
            href="/"
            className="inline-block rounded-full bg-green-800 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-800"
          >
            Calculate your own savings
          </Link>
        </p>
      </main>
    </div>
  );
}

async function ReportBody({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getReport(getDb(), id);
  if (!report) notFound();
  return <ResultsView report={report} />;
}