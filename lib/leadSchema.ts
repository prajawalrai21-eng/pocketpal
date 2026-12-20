import { z } from "zod";

export const SPEND_BANDS = [
  "Under $500 a month",
  "$500 to $1,000 a month",
  "$1,000 to $5,000 a month",
  "$5,000 to $20,000 a month",
  "Over $20,000 a month",
] as const;

// Used by both the form (to show messages) and the server (to enforce the rules).
export const leadSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address.")
    .max(254, "That email address is too long.")
    .pipe(z.email("Enter a valid email address.")),
  company: z.string().trim().max(100, "Keep the company name under 100 characters.").optional(),
  role: z.string().trim().max(100, "Keep the role under 100 characters.").optional(),
  spendBand: z.enum(SPEND_BANDS).optional(),
  kind: z.enum(["contact", "price_alert"]),
  // Honeypot: real visitors never see or fill this. Bots often do.
  website: z.string().max(500).optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;
