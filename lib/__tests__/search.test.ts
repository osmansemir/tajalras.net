import { expect, it } from "vitest";
import { codeSearchTerm } from "@/lib/search";

it("compacts a model code search to letters and digits", () => {
  expect(codeSearchTerm("AG-TR")).toBe("agtr");
  expect(codeSearchTerm("200-10")).toBe("20010");
  expect(codeSearchTerm("AN AG-OP 200-10")).toBe("anagop20010");
  expect(codeSearchTerm("ag-op 200")).toBe("agop200");
  expect(codeSearchTerm("AN AG-RT 100-0.5")).toBe("anagrt10005");
  expect(codeSearchTerm(" AG-MS ")).toBe("agms");
});

it("treats a bare series or 'AN AG' prefix as a code search", () => {
  expect(codeSearchTerm("AN AG")).toBe("anag");
  expect(codeSearchTerm("ag op")).toBe("agop");
});

it("leaves ordinary searches to the word search", () => {
  expect(codeSearchTerm("soap")).toBeNull();
  expect(codeSearchTerm("oil press")).toBeNull();
  expect(codeSearchTerm("")).toBeNull();
  expect(codeSearchTerm("   ")).toBeNull();
  expect(codeSearchTerm("agriculture")).toBeNull();
});

it("still offers a code search for hyphenated words, which falls back when nothing matches", () => {
  // "walk-behind" looks code-like; the caller falls back to the word
  // search when the code search finds nothing.
  expect(codeSearchTerm("walk-behind")).toBe("walkbehind");
});

it("never returns characters that could break a tsquery", () => {
  for (const input of ["AG-TR'|&!", "200-10:*", "(AG)-(OP)", "AG-ÖP 1-2"]) {
    const term = codeSearchTerm(input);
    if (term !== null) expect(term).toMatch(/^[a-z0-9]+$/);
  }
});
