"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { MODELS } from "../data/models";
import { workloadSchema, type WorkloadInput } from "../lib/schema";
import { optimizeWorkload, type Report } from "../lib/optimize";
import { MAX_INPUT_CHARS } from "../lib/limits";
import { emptyLine, linesFromIntake, type LineDraft, type Note } from "../lib/intakeToForm";
import type { IntakeLine } from "../lib/intake";
import ResultsView from "./ResultsView";
import LeadForm from "./LeadForm";
import ShareButton from "./ShareButton";

const TASK_TYPES = [
  ["chat", "Chat or support bot"],
  ["classification_extraction", "Classification or extraction"],
  ["summarisation", "Summarisation"],
  ["rag_qa", "Question answering over documents"],
  ["code_generation", "Code generation"],
  ["agentic", "Agents and multi-step tasks"],
] as const;

const QUALITY_NEEDS = [
  ["frontier", "Best available quality"],
  ["good_enough", "Good enough for the job"],
  ["cheapest", "Cheapest that works"],
] as const;

const PROVIDER_LABELS: Record<string, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Open-weight (Groq)",
};

const INPUT_CLASS =
  "mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-stone-900 shadow-sm focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700/30";

// A label, a control, and a message line (error in red, otherwise a hint).
// Defined outside the form component so React keeps the same input while you type.
function Field(props: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  note?: Note;
  children: React.ReactNode;
}) {
  const { id, label, hint, error, note, children } = props;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-stone-900">
        {label}
      </label>
      {children}
      <p
        id={`${id}-msg`}
        className={
          error
            ? "mt-1 text-sm text-red-700"
            : note
              ? "mt-1 text-sm font-medium text-amber-900"
              : "mt-1 text-xs text-stone-600"
        }
      >
        {error ?? (note ? `\u26A0 ${note.text}` : (hint ?? ""))}
      </p>
    </div>
  );
}

export default function WorkloadForm() {
  const [lines, setLines] = useState<LineDraft[]>([emptyLine()]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [report, setReport] = useState<Report | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const [submitted, setSubmitted] = useState<WorkloadInput["lines"] | null>(null);
  const [notes, setNotes] = useState<Record<string, Note>>({});
  const [intakeText, setIntakeText] = useState("");
  const [intakeStatus, setIntakeStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [intakeMessage, setIntakeMessage] = useState("");

  // When a result appears, bring it into view and move keyboard focus to it.
  useEffect(() => {
    if (report) resultsRef.current?.focus();
    if (report) resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [report]);

  function update(index: number, field: keyof LineDraft, value: string) {
    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, [field]: value } : l)));
    // Once the visitor touches a field, the "please check" note has done its job.
    setNotes((prev) => {
      const key = `${index}.${field}`;
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  async function runIntake() {
    setIntakeStatus("loading");
    setIntakeMessage("");
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: intakeText }),
      });
      const data = (await res.json()) as { lines?: IntakeLine[]; error?: string };
      if (!res.ok || !data.lines) {
        setIntakeStatus("error");
        setIntakeMessage(data.error ?? "The AI helper could not read that. Please use the form below.");
        return;
      }
      const filled = linesFromIntake(data.lines);
      setLines(filled.drafts);
      setNotes(filled.notes);
      setErrors({});
      setReport(null);
      setIntakeStatus("done");
      setIntakeMessage(
        "The form below is filled in. Check every value, especially the ones marked with a warning, before you calculate."
      );
    } catch {
      setIntakeStatus("error");
      setIntakeMessage("The AI helper is unavailable right now. Please use the form below.");
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();

    // Turn the typed text into numbers. Empty text becomes NaN, which the checker rejects.
    const candidate = {
      lines: lines.map((l) => ({
        modelId: l.modelId,
        requestsPerMonth: l.requestsPerMonth.trim() === "" ? NaN : Number(l.requestsPerMonth),
        avgInputTokens: l.avgInputTokens.trim() === "" ? NaN : Number(l.avgInputTokens),
        avgOutputTokens: l.avgOutputTokens.trim() === "" ? NaN : Number(l.avgOutputTokens),
        taskType: l.taskType,
        qualityNeed: l.qualityNeed,
        repeatedPrefixShare: l.repeatedPct.trim() === "" ? NaN : Number(l.repeatedPct) / 100,
        batchableShare: l.batchablePct.trim() === "" ? NaN : Number(l.batchablePct) / 100,
      })),
    };

    const parsed = workloadSchema.safeParse(candidate);
    if (!parsed.success) {
      const found: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join("."); // e.g. lines.0.requestsPerMonth
        if (!found[key]) found[key] = issue.message;
      }
      setErrors(found);
      setReport(null);
      setSubmitted(null);
      return;
    }

    setErrors({});
    setSubmitted(parsed.data.lines);
    setReport(optimizeWorkload(parsed.data.lines));
  }

  // Builds a number box inside a Field. This is a plain function call, not a component.
  function numberField(
    index: number,
    field: keyof LineDraft,
    schemaKey: string,
    label: string,
    hint: string
  ) {
    const id = `${field}-${index}`;
    const err = errors[`lines.${index}.${schemaKey}`];
    return (
      <Field id={id} label={label} hint={hint} error={err} note={notes[`${index}.${field}`]}>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          className={INPUT_CLASS}
          value={lines[index][field]}
          onChange={(e) => update(index, field, e.target.value)}
          aria-invalid={err ? true : undefined}
          aria-describedby={`${id}-msg`}
        />
      </Field>
    );
  }

  function selectField(
    index: number,
    field: keyof LineDraft,
    schemaKey: string,
    label: string,
    options: React.ReactNode
  ) {
    const id = `${field}-${index}`;
    const err = errors[`lines.${index}.${schemaKey}`];
    return (
      <Field id={id} label={label} error={err} note={notes[`${index}.${field}`]}>
        <select
          id={id}
          className={INPUT_CLASS}
          value={lines[index][field]}
          onChange={(e) => update(index, field, e.target.value)}
          aria-invalid={err ? true : undefined}
          aria-describedby={`${id}-msg`}
        >
          {options}
        </select>
      </Field>
    );
  }

  return (
    <div>
      <section className="mb-8 rounded-2xl bg-green-50 p-5 ring-1 ring-green-200 sm:p-6">
        <h2 className="text-xl font-semibold text-stone-900">Describe your usage (optional)</h2>
        <p className="mt-1 text-sm text-stone-700">
          Write it in plain English and an AI will fill in the form for you. You can then check and
          change every value. The AI only reads your text; it never works out the costs.
        </p>
        <label htmlFor="intake-text" className="mt-4 block text-sm font-medium text-stone-900">
          Your description
        </label>
        <textarea
          id="intake-text"
          rows={4}
          maxLength={MAX_INPUT_CHARS}
          className={INPUT_CLASS}
          value={intakeText}
          onChange={(e) => setIntakeText(e.target.value)}
          placeholder="Example: We run a support chatbot on Claude Sonnet 5.5, about 1,000 chats a day, each with a 3,000 token prompt and 400 tokens of answer."
        />
        <div className="mt-1 flex items-center justify-between gap-4">
          <p className="text-xs text-stone-600">
            {intakeText.length} / {MAX_INPUT_CHARS} characters
          </p>
          <button
            type="button"
            onClick={runIntake}
            disabled={intakeStatus === "loading" || intakeText.trim().length === 0}
            className="rounded-full bg-green-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-800 disabled:bg-stone-500"
          >
            {intakeStatus === "loading" ? "Reading..." : "Fill the form with AI"}
          </button>
        </div>
        <p
          role="status"
          aria-live="polite"
          className={intakeStatus === "error" ? "mt-2 text-sm text-red-700" : "mt-2 text-sm text-stone-800"}
        >
          {intakeMessage}
        </p>
      </section>

      <form onSubmit={onSubmit} noValidate className="space-y-8">
        {lines.map((_, i) => (
          <fieldset key={i} className="rounded-2xl border-0 bg-white p-5 shadow-sm ring-1 ring-stone-200 sm:p-6">
            <legend className="float-left mb-4 rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-900">
              Workload {i + 1}
            </legend>
            <div className="clear-both grid gap-5 sm:grid-cols-2">
              {selectField(
                i,
                "modelId",
                "modelId",
                "Model you use today",
                Object.entries(PROVIDER_LABELS).map(([provider, label]) => (
                  <optgroup key={provider} label={label}>
                    {MODELS.filter((m) => m.provider === provider).map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </optgroup>
                ))
              )}
              {selectField(
                i,
                "taskType",
                "taskType",
                "What is it used for?",
                TASK_TYPES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))
              )}
              {numberField(i, "requestsPerMonth", "requestsPerMonth", "Requests per month", "How many times you call the model in a month.")}
              {selectField(
                i,
                "qualityNeed",
                "qualityNeed",
                "Quality you need",
                QUALITY_NEEDS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))
              )}
              {numberField(i, "avgInputTokens", "avgInputTokens", "Average input tokens per request", "The prompt you send. About 750 words is 1,000 tokens.")}
              {numberField(i, "avgOutputTokens", "avgOutputTokens", "Average output tokens per request", "The answer you get back.")}
              {numberField(i, "repeatedPct", "repeatedPrefixShare", "Repeated start of the prompt (%)", "How much of each prompt is identical every time, from 0 to 100.")}
              {numberField(i, "batchablePct", "batchableShare", "Requests that can wait up to 24 hours (%)", "These can use cheaper batch pricing, from 0 to 100.")}
            </div>

            {lines.length > 1 && (
              <button
                type="button"
                onClick={() => setLines((prev) => prev.filter((_, idx) => idx !== i))}
                className="mt-5 text-sm font-medium text-red-700 underline"
              >
                Remove workload {i + 1}
              </button>
            )}
          </fieldset>
        ))}

        {errors["lines"] && <p className="text-sm text-red-700">{errors["lines"]}</p>}

        <div className="flex flex-wrap gap-3">
          {lines.length < 10 && (
            <button
              type="button"
              onClick={() => setLines((prev) => [...prev, emptyLine()])}
              className="rounded-full border border-stone-400 bg-white px-5 py-2.5 text-sm font-medium text-stone-900 hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-800"
            >
              Add another workload
            </button>
          )}
          <button
            type="submit"
            className="rounded-full bg-green-800 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-800"
          >
            Calculate savings
          </button>
        </div>
      </form>

      {report && (
        <div ref={resultsRef} tabIndex={-1} aria-live="polite" className="mt-10 outline-none">
          <ResultsView report={report} />
        </div>
      )}

      {report && submitted && <ShareButton key={`share-${JSON.stringify(submitted)}`} lines={submitted} />}

      {report && submitted && (
        <LeadForm
          key={JSON.stringify(submitted)}
          lines={submitted}
          verdict={report.verdict}
          alreadyEfficient={report.alreadyEfficient}
        />
      )}
    </div>
  );
}