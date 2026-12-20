import { Suspense } from "react";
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
    <main className="mx-auto max-w-3xl p-6 sm:p-8">
      <h1 className="text-3xl font-bold text-gray-900">AI cost savings report</h1>
      <p className="mt-2 mb-8 text-gray-700">
        This report was created with {APP_NAME}. It shows no personal details.
      </p>
      <Suspense fallback={<p className="text-gray-700">Loading report...</p>}>
        <ReportBody params={params} />
      </Suspense>
      <p className="mt-10">
        <a href="/" className="text-blue-800 underline">
          Calculate your own savings
        </a>
      </p>
    </main>
  );
}

async function ReportBody({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getReport(getDb(), id);
  if (!report) notFound();
  return <ResultsView report={report} />;
}