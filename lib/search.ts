// Model codes such as "AN AG-OP 200-10" are indexed (see the
// search_model_codes migrations) as compact tokens with the punctuation
// removed: the whole code ("anagop20010"), the code without "AN"
// ("agop20010"), the series ("agop") and the model number ("20010").
//
// The normal word search can't find codes well: it splits on punctuation
// and prefix-matches every part, so "200-10" also matches every "100-..."
// model and "AG-TR" matches "tractor". When a search looks like a model
// code, the caller first looks for these compact tokens and falls back to
// the word search when nothing matches.

// Two letters/digits joined by "-", e.g. "AG-TR", "200-10". A dot alone
// isn't enough: "0.5" would compact to "05" and match unrelated codes
// (AN AG-FP 200-05), so decimals stay with the word search.
const JOINED = /[\p{L}\p{N}]-[\p{L}\p{N}]/u;
// Starts with the "AG" series prefix, e.g. "AN AG", "ag op".
const AG_PREFIX = /^(an\s+)?ag(\s|$)/i;

// The compact code to search for, or null for an ordinary search. Only
// lowercase letters and digits are returned, so the value is safe to use
// in a tsquery.
export function codeSearchTerm(searchString: string): string | null {
  const search = searchString.trim();
  if (!JOINED.test(search) && !AG_PREFIX.test(search)) return null;
  const compact = search.toLowerCase().replace(/[^a-z0-9]/g, "");
  return compact || null;
}
