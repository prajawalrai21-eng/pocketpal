import type { FieldName, IntakeLine } from "./intake";

// What the visitor sees in the form. Everything is text until it is checked.
export type LineDraft = {
  modelId: string;
  requestsPerMonth: string;
  avgInputTokens: string;
  avgOutputTokens: string;
  taskType: string;
  qualityNeed: string;
  repeatedPct: string; // typed as 0-100
  batchablePct: string; // typed as 0-100
};

export function emptyLine(): LineDraft {
  return {
    modelId: "anthropic-claude-sonnet-5.5",
    requestsPerMonth: "40000",
    avgInputTokens: "3000",
    avgOutputTokens: "400",
    taskType: "chat",
    qualityNeed: "good_enough",
    repeatedPct: "60",
    batchablePct: "0",
  };
}

// Form box name for each AI field name.
export const DRAFT_FIELD: Record<FieldName, keyof LineDraft> = {
  modelId: "modelId",
  requestsPerMonth: "requestsPerMonth",
  avgInputTokens: "avgInputTokens",
  avgOutputTokens: "avgOutputTokens",
  taskType: "taskType",
  qualityNeed: "qualityNeed",
  repeatedPrefixShare: "repeatedPct",
  batchableShare: "batchablePct",
};

export type Note = { kind: "inferred" | "missing"; text: string };

const pct = (share: number) => String(Number((share * 100).toFixed(2)));

// Turns the AI's answer into form values plus a note for every field the visitor
// should double-check. Notes are keyed like "0.requestsPerMonth" (line, form box).
export function linesFromIntake(lines: IntakeLine[]): {
  drafts: LineDraft[];
  notes: Record<string, Note>;
} {
  const notes: Record<string, Note> = {};

  const drafts = lines.slice(0, 10).map((line, i) => {
    // Start blank so nothing from the example sneaks into a real result.
    const draft: LineDraft = {
      modelId: "",
      requestsPerMonth: "",
      avgInputTokens: "",
      avgOutputTokens: "",
      taskType: "",
      qualityNeed: "",
      repeatedPct: "",
      batchablePct: "",
    };
    const defaults = emptyLine();

    for (const name of Object.keys(DRAFT_FIELD) as FieldName[]) {
      const box = DRAFT_FIELD[name];
      const value = line.values[name];
      const key = `${i}.${box}`;

      if (value !== undefined) {
        draft[box] =
          name === "repeatedPrefixShare" || name === "batchableShare"
            ? pct(value as number)
            : String(value);
        if (line.inferred.includes(name)) {
          notes[key] = { kind: "inferred", text: "The AI worked this out from your text. Please check it." };
        }
        continue;
      }

      // Nothing usable was found for this field.
      if (name === "repeatedPrefixShare" || name === "batchableShare") {
        draft[box] = "0";
        notes[key] = {
          kind: "missing",
          text: "Not mentioned, so 0% is assumed. Change it if that is wrong.",
        };
      } else if (name === "modelId" || name === "taskType" || name === "qualityNeed") {
        draft[box] = defaults[box];
        notes[key] = {
          kind: "missing",
          text: "The AI could not tell, so a default is shown. Please choose the right one.",
        };
      } else {
        notes[key] = { kind: "missing", text: "Not found in your text. Please fill this in." };
      }
    }
    return draft;
  });

  return { drafts, notes };
}