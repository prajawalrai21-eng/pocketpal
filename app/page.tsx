import WorkloadForm from "../components/WorkloadForm";
import { APP_NAME, TAGLINE } from "../lib/brand";

const STEPS = [
  ["1", "Describe", "Tell us in plain English how you use AI models, or fill in the form yourself."],
  ["2", "Check", "Review every value. Anything the AI worked out is marked for you."],
  ["3", "Save", "See what you could save, with every assumption shown."],
] as const;

export default function Home() {
  return (
    <div className="min-h-screen bg-stone-100">
      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
        <header className="rounded-3xl bg-green-900 px-6 py-10 text-white sm:px-10 sm:py-14">
          <div className="flex flex-wrap items-center gap-3">
            <svg
              aria-hidden="true"
              viewBox="0 0 40 40"
              className="h-10 w-10 shrink-0"
              fill="none"
            >
              <rect width="40" height="40" rx="12" fill="#dcfce7" />
              <path
                d="M10 14l7 7 5-5 8 8"
                stroke="#14532d"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M24 24h6v-6" stroke="#14532d" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p className="rounded-full bg-white/15 px-3 py-1 text-sm font-medium text-green-50">
              Free LLM cost estimator
            </p>
          </div>
          <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl">{APP_NAME}</h1>
          <p className="mt-3 max-w-xl text-lg text-green-100">
            {TAGLINE} Describe how you use AI models below.
          </p>
        </header>

        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {STEPS.map(([n, title, text]) => (
            <li
              key={n}
              className="flex items-start gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200 sm:block sm:p-5"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-green-900">
                {n}
              </span>
              <div>
                <p className="text-base font-semibold text-stone-900 sm:mt-3">{title}</p>
                <p className="mt-1 text-sm text-stone-700">{text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-8">
          <WorkloadForm />
        </div>
      </main>
    </div>
  );
}