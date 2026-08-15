import { type JSONPrimitive } from "./types";

export interface SearchEntry {
  path: string;
  valueText: string;
  normalizedPath: string;
  normalizedValue: string;
}

export interface SearchMatch extends SearchEntry {
  matchesPath: boolean;
  matchesValue: boolean;
}

export interface SearchResult {
  matches: SearchMatch[];
  total: number;
}

export function appendKeyToPath(key: string | number, path: string): string {
  if (Number.isInteger(key)) return `${path}[${key.toString()}]`;
  if (/[^A-Za-z0-9_$]/.test(key.toString())) return `${path}["${key}"]`;
  return `${path}.${key}`;
}

export function createSearchEntry(
  path: string,
  value?: JSONPrimitive,
): SearchEntry {
  const valueText = value === undefined ? "" : String(value);
  return {
    path,
    valueText,
    normalizedPath: path.toLocaleLowerCase(),
    normalizedValue: valueText.toLocaleLowerCase(),
  };
}

export function searchEntries(
  entries: SearchEntry[],
  query: string,
  limit = 200,
): SearchResult {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) return { matches: [], total: 0 };

  const matches: SearchMatch[] = [];
  let total = 0;

  entries.forEach((entry) => {
    const matchesPath = entry.normalizedPath.includes(normalizedQuery);
    const matchesValue = entry.normalizedValue.includes(normalizedQuery);
    if (!matchesPath && !matchesValue) return;

    total += 1;
    if (matches.length < limit) {
      matches.push({ ...entry, matchesPath, matchesValue });
    }
  });

  return { matches, total };
}
