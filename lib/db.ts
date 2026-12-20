import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Server only. The secret key must never be imported into a browser component.
export function getDb(): SupabaseClient {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("Supabase is not configured.");
  }
  return createClient(url, key, { auth: { persistSession: false } });
}
