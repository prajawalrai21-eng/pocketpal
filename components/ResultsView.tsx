import { DATA_AS_OF } from "../data/models";
import type { LeverName, LineResult, Report } from "../lib/optimize";

const LEVER_LABELS: Record<LeverName, string> = {
  downgrade: "Cheaper model",
  caching: "Prompt caching",
  batch: "Batch pricing",
  routing: "Routing",
  meterline: "Meterline discount",
};

const LEVER_ORDER: LeverName[] = ["downgrade", "caching", "batch", "routing", "meterline"];

const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

const CARD = "rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200 sm:p-6";

// Shows one finished report. It has no buttons or state, so the same component also
// powers the public shareable page.
export default function ResultsView({ report }: { report: Report }) {
  const maxLever = Math.max(...LEVER_ORDER.map((l) => report.leverTotals[l]), 1);
  const lowSavings = report.verdict === "small_savings" || report.alreadyEfficient;
  const percentSaved =
    report.currentTotal > 0 ? Math.round((report.monthlySavings / report.currentTotal) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* 1. Headline numbers */}
      <section
        aria-labelledby="headline-heading"
        className="rounded-3xl bg-green-900 p-6 text-white sm:p-8"
      >
        <h2 id="headline-heading" className="text-sm font-semibold uppercase tracking-wide text-green-100">
          Your result
        </h2>
        <p className="mt-3 text-sm text-green-100">You could save about</p>
        <p className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          {money(report.annualSavings)} <span className="text-xl font-bold text-green-100">a year</span>
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl bg-white/10 p-4">
            <dt className="text-xs text-green-100">Current spend</dt>
            <dd className="mt-1 text-lg font-bold">{money(report.currentTotal)}</dd>
            <dd className="text-xs text-green-100">per month</dd>
          </div>
          <div className="rounded-2xl bg-white/10 p-4">
            <dt className="text-xs text-green-100">Optimised spend</dt>
            <dd className="mt-1 text-lg font-bold">{money(report.optimisedTotal)}</dd>
            <dd className="text-xs text-green-100">per month</dd>
          </div>
          <div className="rounded-2xl bg-white/10 p-4">
            <dt className="text-xs text-green-100">Monthly savings</dt>
            <dd className="mt-1 text-lg font-bold">{money(report.monthlySavings)}</dd>
            <dd className="text-xs text-green-100">per month</dd>
          </div>
          <div className="rounded-2xl bg-white/10 p-4">
            <dt className="text-xs text-green-100">Share of the bill</dt>
            <dd className="mt-1 text-lg font-bold">{percentSaved}%</dd>
            <dd className="text-xs text-green-100">saved</dd>
          </div>
        </dl>
      </section>

      {/* 2. Honest messages, depending on how much there is to save */}
      {report.verdict === "meterline_prominent" && (
        <section className="rounded-2xl bg-green-50 p-5 ring-2 ring-green-700 sm:p-6">
          <p className="inline-block rounded-full bg-green-800 px-3 py-1 text-xs font-semibold text-white">
            Worth a conversation
          </p>
          <h2 className="mt-3 text-xl font-bold text-stone-900">Meterline can help with this</h2>
          <p className="mt-2 text-stone-800">
            You could save about {money(report.monthlySavings)} a month. At this spend, Meterline&apos;s
            flat 20% committed-capacity discount alone is worth {money(report.leverTotals.meterline)} a
            month, and it is already included in the numbers above.
          </p>
        </section>
      )}
      {lowSavings && (
        <section className={CARD}>
          <h2 className="text-xl font-bold text-stone-900">
            {report.alreadyEfficient ? "Your setup is already efficient" : "There is not much to save here"}
          </h2>
          <p className="mt-2 text-stone-800">
            {report.alreadyEfficient
              ? "Apart from the flat Meterline discount, none of the savings levers would change your bill by much. That is a good sign."
              : `The most we found is ${money(report.monthlySavings)} a month, which is probably not worth a migration on its own.`}{" "}
            Model prices change often, so it can be worth checking again later.
          </p>
        </section>
      )}

      {/* 3. Chart: where the savings come from */}
      <section aria-labelledby="levers-heading" className={CARD}>
        <h2 id="levers-heading" className="text-xl font-bold text-stone-900">
          Where the savings come from
        </h2>
        <p className="mt-1 text-sm text-stone-700">
          Levers are applied in this order, each on what is left after the one before, so nothing is
          counted twice. Savings per month, all workloads together.
        </p>
        <ol className="mt-5 space-y-4">
          {LEVER_ORDER.map((lever) => {
            const value = report.leverTotals[lever];
            const width = value <= 0 ? 0 : Math.max(2, (value / maxLever) * 100);
            return (
              <li
                key={lever}
                className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 text-sm sm:grid-cols-[9rem_1fr_6rem]"
              >
                <span className="order-1 font-medium text-stone-900">{LEVER_LABELS[lever]}</span>
                <span className="order-2 text-right font-semibold text-stone-900 sm:order-3">{money(value)}</span>
                <span
                  className="order-3 col-span-2 block h-3 rounded-full bg-stone-200 sm:order-2 sm:col-span-1"
                  aria-hidden="true"
                >
                  <span className="block h-3 rounded-full bg-green-700" style={{ width: `${width}%` }} />
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      {/* 4. Per-line breakdown */}
      <section aria-labelledby="lines-heading">
        <h2 id="lines-heading" className="text-xl font-bold text-stone-900">
          Breakdown by workload
        </h2>
        <div className="mt-4 space-y-5">
          {report.lines.map((line, i) => (
            <LineCard key={i} line={line} index={i} />
          ))}
        </div>
      </section>

      {/* 5. Assumptions */}
      <section aria-labelledby="assumptions-heading" className="rounded-2xl bg-stone-200/60 p-5 text-sm text-stone-800 sm:p-6">
        <h2 id="assumptions-heading" className="text-xl font-bold text-stone-900">
          Assumptions
        </h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          {report.assumptions.map((a) => (
            <li key={a}>{a}</li>
          ))}
          <li>Prices are list prices per million tokens, as of {DATA_AS_OF}. Check each provider before you switch.</li>
        </ul>
      </section>
    </div>
  );
}

function LineCard({ line, index }: { line: LineResult; index: number }) {
  const changed = line.currentModel.id !== line.recommendedModel.id;
  const saved = line.currentCost - line.finalCost;
  return (
    <article className={CARD}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-900">
          Workload {index + 1}
        </h3>
        {saved > 0 && (
          <p className="rounded-full bg-green-800 px-3 py-1 text-sm font-semibold text-white">
            Save {money(saved)} a month
          </p>
        )}
      </div>
      <p className="mt-3 text-lg text-stone-900">
        {changed ? (
          <>
            {line.currentModel.name} <span aria-label="to">→</span> <strong>{line.recommendedModel.name}</strong>
          </>
        ) : (
          <>
            Stay on <strong>{line.currentModel.name}</strong>
          </>
        )}
      </p>
      <p className="mt-1 text-stone-900">
        {money(line.currentCost)} <span aria-label="to">→</span> <strong>{money(line.finalCost)}</strong> a month
      </p>
      <p className="mt-2 text-sm text-stone-800">{line.summary}</p>
      {line.provisional && (
        <p className="mt-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          Note: the quality tier of {line.recommendedModel.name} is provisional, so treat this
          recommendation with extra care.
        </p>
      )}

      {/* Order the levers were applied in */}
      <details className="mt-4 rounded-xl bg-stone-50 p-3 ring-1 ring-stone-200">
        <summary className="cursor-pointer text-sm font-semibold text-green-800">How we got there</summary>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-stone-800">
          {line.steps.map((s) => (
            <li key={s.lever}>
              <strong>{LEVER_LABELS[s.lever]}:</strong>{" "}
              {s.applied ? `saves ${money(s.savings)}. ` : "no saving. "}
              {s.reason}
            </li>
          ))}
        </ol>
      </details>

      {/* Top 3 models */}
      <h4 className="mt-5 text-sm font-semibold text-stone-900">Top 3 cheapest models that fit this task</h4>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Top three models for workload {index + 1}, at list price</caption>
          <thead>
            <tr className="border-b border-stone-300 text-stone-700">
              <th scope="col" className="py-2 pr-2 font-medium">Model</th>
              <th scope="col" className="py-2 pl-2 text-right font-medium">List price / month</th>
            </tr>
          </thead>
          <tbody>
            {line.topOptions.map((o) => (
              <tr key={o.model.id} className="border-b border-stone-200 last:border-0">
                <td className="py-2 pr-2 text-stone-900">
                  {o.model.name}
                  {o.model.tierProvisional ? " (provisional tier)" : ""}
                </td>
                <td className="py-2 pl-2 text-right text-stone-900">{money(o.monthlyCost)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}