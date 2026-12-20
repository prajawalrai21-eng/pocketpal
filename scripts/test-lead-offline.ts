import { leadSchema } from "../lib/leadSchema";
import { checkLeadLimit, resetLimits, MAX_LEADS_PER_IP } from "../lib/limits";
import { newReportId } from "../lib/reports";

const show = (label: string, input: unknown) => {
  const r = leadSchema.safeParse(input);
  console.log(label.padEnd(26), r.success ? "accepted" : `rejected: ${r.error.issues[0]?.message}`);
};

show("good email", { email: "  Ana@Example.com ", kind: "contact" });
show("with optional fields", { email: "a@b.co", company: "Acme", role: "CTO", spendBand: "Over $20,000 a month", kind: "price_alert" });
show("empty email", { email: "", kind: "contact" });
show("not an email", { email: "hello", kind: "contact" });
show("bad kind", { email: "a@b.co", kind: "spam" });
show("bad spend band", { email: "a@b.co", kind: "contact", spendBand: "lots" });

resetLimits();
const calls = Array.from({ length: MAX_LEADS_PER_IP + 1 }, () => checkLeadLimit("5.5.5.5").ok);
console.log("lead limit:", calls.join(", "));

const ids = new Set(Array.from({ length: 1000 }, newReportId));
console.log("1000 report ids all different:", ids.size === 1000, "| example length:", newReportId().length);
