import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/types/database.types";

let client: SupabaseClient<Database> | undefined;

// Cookie-less client for public, read-only queries. Unlike the SSR client in
// ./server.ts it does not call `cookies()`, so pages using it can be
// statically rendered and its results can be cached.
//
// Created lazily (not at module load) so a missing env var only fails the
// component that queries data, which its error boundary handles, instead of
// crashing every page that imports lib/data.
export function getSupabase() {
  if (client) return client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // Publishable key (sb_publishable_...) replaces the legacy anon key; the
  // anon fallback keeps things working until the env var is switched over.
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Add them to .env.local.",
    );
  }

  client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}
