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

// Shows one finished report. It has no buttons or state, so the same component can
// later power the public shareable page.
export default function ResultsView({ report }: { report: Report }) {
  const maxLever = Math.max(...LEVER_ORDER.map((l) => report.leverTotals[l]), 1);
  const lowSavings = report.verdict === "small_savings" || report.alreadyEfficient;

  return (
    <div className="space-y-10">
      {/* 1. Headline numbers */}
      <section aria-labelledby="headline-heading" className="rounded-lg bg-gray-100 p-5">
        <h2 id="headline-heading" className="text-lg font-semibold text-gray-900">
          Your result
        </h2>
        <dl className="mt-3 grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-sm text-gray-700">Current spend</dt>
            <dd className="text-2xl font-bold text-gray-900">{money(report.currentTotal)} / month</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-700">Optimised spend</dt>
            <dd className="text-2xl font-bold text-gray-900">{money(report.optimisedTotal)} / month</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-700">Annual savings</dt>
            <dd className="text-2xl font-bold text-green-800">{money(report.annualSavings)}</dd>
          </div>
        </dl>
      </section>

      {/* 2. Honest messages, depending on how much there is to save */}
      {report.verdict === "meterline_prominent" && (
        <section className="rounded-lg border-2 border-blue-700 bg-blue-50 p-5">
          <h2 className="text-lg font-semibold text-gray-900">Meterline is worth a conversation</h2>
          <p className="mt-2 text-gray-800">
            You could save about {money(report.monthlySavings)} a month. At this spend, Meterline&apos;s
            flat 20% committed-capacity discount alone is worth {money(report.leverTotals.meterline)} a
            month, and it is already included in the numbers above.
          </p>
        </section>
      )}
      {lowSavings && (
        <section className="rounded-lg border border-gray-400 bg-white p-5">
          <h2 className="text-lg font-semibold text-gray-900">
            {report.alreadyEfficient ? "Your setup is already efficient" : "There is not much to save here"}
          </h2>
          <p className="mt-2 text-gray-800">
            {report.alreadyEfficient
              ? "Apart from the flat Meterline discount, none of the savings levers would change your bill by much. That is a good sign."
              : `The most we found is ${money(report.monthlySavings)} a month, which is probably not worth a migration on its own.`}{" "}
            Model prices change often, so it can be worth checking again later.
          </p>
        </section>
      )}

      {/* 3. Chart: where the savings come from */}
      <section aria-labelledby="levers-heading">
        <h2 id="levers-heading" className="text-lg font-semibold text-gray-900">
          Where the savings come from
        </h2>
        <p className="mt-1 text-sm text-gray-700">
          Levers are applied in this order, each on what is left after the one before, so nothing is
          counted twice. Savings per month, all workloads together.
        </p>
        <ol className="mt-4 space-y-3">
          {LEVER_ORDER.map((lever) => {
            const value = report.leverTotals[lever];
            const width = value <= 0 ? 0 : Math.max(2, (value / maxLever) * 100);
            return (
              <li key={lever} className="grid grid-cols-[9rem_1fr_6rem] items-center gap-3 text-sm">
                <span className="text-gray-900">{LEVER_LABELS[lever]}</span>
                <span className="block h-4 rounded bg-gray-200" aria-hidden="true">
                  <span className="block h-4 rounded bg-blue-700" style={{ width: `${width}%` }} />
                </span>
                <span className="text-right font-medium text-gray-900">{money(value)}</span>
              </li>
            );
          })}
        </ol>
      </section>

      {/* 4. Per-line breakdown */}
      <section aria-labelledby="lines-heading">
        <h2 id="lines-heading" className="text-lg font-semibold text-gray-900">
          Breakdown by workload
        </h2>
        <div className="mt-4 space-y-6">
          {report.lines.map((line, i) => (
            <LineCard key={i} line={line} index={i} />
          ))}
        </div>
      </section>

      {/* 5. Assumptions */}
      <section aria-labelledby="assumptions-heading" className="text-sm text-gray-800">
        <h2 id="assumptions-heading" className="text-lg font-semibold text-gray-900">
          Assumptions
        </h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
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
  return (
    <article className="rounded-lg border border-gray-300 p-4">
      <h3 className="font-semibold text-gray-900">Workload {index + 1}</h3>
      <p className="mt-1 text-gray-900">
        {changed ? (
          <>
            {line.currentModel.name} <span aria-label="to">→</span> <strong>{line.recommendedModel.name}</strong>
          </>
        ) : (
          <>
            Stay on <strong>{line.currentModel.name}</strong>
          </>
        )}
        : {money(line.currentCost)} <span aria-label="to">→</span> <strong>{money(line.finalCost)}</strong> a month
      </p>
      <p className="mt-1 text-sm text-gray-800">{line.summary}</p>
      {line.provisional && (
        <p className="mt-1 text-sm text-amber-900">
          Note: the quality tier of {line.recommendedModel.name} is provisional, so treat this
          recommendation with extra care.
        </p>
      )}

      {/* Order the levers were applied in */}
      <details className="mt-3">
        <summary className="cursor-pointer text-sm font-medium text-blue-800">How we got there</summary>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-gray-800">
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
      <h4 className="mt-4 text-sm font-semibold text-gray-900">Top 3 cheapest models that fit this task</h4>
      <table className="mt-1 w-full text-left text-sm">
        <caption className="sr-only">Top three models for workload {index + 1}, at list price</caption>
        <thead>
          <tr className="border-b border-gray-300 text-gray-700">
            <th scope="col" className="py-1 pr-2 font-medium">Model</th>
            <th scope="col" className="py-1 pr-2 text-right font-medium">List price / month</th>
          </tr>
        </thead>
        <tbody>
          {line.topOptions.map((o) => (
            <tr key={o.model.id} className="border-b border-gray-200">
              <td className="py-1 pr-2 text-gray-900">
                {o.model.name}
                {o.model.tierProvisional ? " (provisional tier)" : ""}
              </td>
              <td className="py-1 pr-2 text-right text-gray-900">{money(o.monthlyCost)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}
