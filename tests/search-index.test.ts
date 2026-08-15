import {
  appendKeyToPath,
  createSearchEntry,
  searchEntries,
} from "../src/search-index.js";

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

const entries = [
  createSearchEntry("x.users[0].name", "Ada Lovelace"),
  createSearchEntry("x.users[0].active", false),
  createSearchEntry("x.users[0].score", 0),
  createSearchEntry("x.users[0].note", null),
];

assert(searchEntries(entries, "NAME").total === 1, "matches paths");
assert(searchEntries(entries, "lovelace").total === 1, "matches values");
assert(searchEntries(entries, "FALSE").total === 1, "matches booleans");
assert(
  searchEntries(entries, "0").matches.some(
    (match) => match.path.endsWith(".score") && match.matchesValue,
  ),
  "matches zero values",
);
assert(searchEntries(entries, "null").total === 1, "matches null values");
assert(searchEntries(entries, "  ").total === 0, "ignores empty queries");
assert(searchEntries(entries, "users", 2).matches.length === 2, "caps rows");
assert(searchEntries(entries, "users", 2).total === 4, "keeps total count");
assert(appendKeyToPath(2, "x.items") === "x.items[2]", "formats arrays");
assert(
  appendKeyToPath("first name", "x") === 'x["first name"]',
  "formats special keys",
);

const largeIndex = Array.from({ length: 100_000 }, (_, index) =>
  createSearchEntry(`x.items[${index}].label`, `value-${index}`),
);
const startedAt = performance.now();
const largeResult = searchEntries(largeIndex, "items", 200);
const elapsed = Math.round(performance.now() - startedAt);

assert(largeResult.total === 100_000, "counts all large-index matches");
assert(largeResult.matches.length === 200, "caps large-index result rows");

console.log(`search-index tests passed; 100k scan: ${elapsed}ms`);
