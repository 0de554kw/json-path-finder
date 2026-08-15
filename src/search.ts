import { debounce } from "./helpers";
import { Reader } from "./reader";
import { type AppState } from "./state";
import { type SearchMatch } from "./search-index";

const RESULT_LIMIT = 200;
const VALUE_PREVIEW_LIMIT = 180;

function valuePreview(value: string): string {
  if (value.length <= VALUE_PREVIEW_LIMIT) return value;
  return `${value.slice(0, VALUE_PREVIEW_LIMIT)}…`;
}

function createResultButton(
  match: SearchMatch,
  onSelect: () => void,
): HTMLElement {
  const button = document.createElement("button");
  button.classList.add("json-search-result");

  const path = document.createElement("span");
  path.classList.add("json-search-result-path");
  path.textContent = match.path;
  button.appendChild(path);

  if (match.valueText) {
    const value = document.createElement("span");
    value.classList.add("json-search-result-value");
    value.textContent = valuePreview(match.valueText);
    button.appendChild(value);
  }

  button.addEventListener("click", onSelect);
  return button;
}

export function initSearch(reader: Reader, state: AppState): void {
  const input = document.querySelector<HTMLInputElement>(
    "#reader-search-input",
  );
  const clearButton = document.querySelector<HTMLButtonElement>(
    "#reader-search-clear",
  );
  const status = document.getElementById("reader-search-status");
  const results = document.getElementById("json-search-results");
  const tree = document.getElementById("json-reader");
  if (!input || !clearButton || !status || !results || !tree) return;

  const renderSearch = (query: string) => {
    if (query !== input.value) return;

    const normalizedQuery = query.trim();
    clearButton.disabled = !normalizedQuery;
    results.textContent = "";

    if (!normalizedQuery) {
      results.hidden = true;
      tree.hidden = false;
      status.textContent = "Type to search";
      return;
    }

    const searchResult = reader.search(normalizedQuery, RESULT_LIMIT);
    tree.hidden = true;
    results.hidden = false;

    if (!searchResult.total) {
      status.textContent = "No matches";
      return;
    }

    status.textContent =
      searchResult.total > searchResult.matches.length
        ? `${searchResult.matches.length} of ${searchResult.total}`
        : `${searchResult.total} match${searchResult.total === 1 ? "" : "es"}`;

    searchResult.matches.forEach((match) => {
      const button = createResultButton(match, () => {
        input.value = "";
        renderSearch("");
        reader.selectPath(match.path);
      });
      results.appendChild(button);
    });
  };

  const debouncedRenderSearch = debounce(renderSearch, 200);

  input.addEventListener("input", () => {
    status.textContent = input.value.trim() ? "Searching…" : "Type to search";
    debouncedRenderSearch(input.value);
  });

  input.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    input.value = "";
    renderSearch("");
  });

  clearButton.addEventListener("click", () => {
    input.value = "";
    renderSearch("");
    input.focus();
  });

  state.subscribe("jsonText", "refresh JSON search results", () => {
    debouncedRenderSearch(input.value);
  });
}
