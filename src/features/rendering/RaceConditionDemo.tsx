import { useEffect, useState } from "react";

interface SearchResult {
  query: string;
  items: string[];
}

function fakeSearch(query: string, signal: AbortSignal): Promise<SearchResult> {
  return new Promise((resolve, reject) => {
    const delay = query === "a" ? 600 : 100;
    const timer = setTimeout(() => {
      resolve({ query, items: [`${query}-1`, `${query}-2`] });
    }, delay);

    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}

export function RaceConditionDemo() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!query) return;

    const controller = new AbortController();

    fakeSearch(query, controller.signal)
      .then((result) => {
        setResults(result);
        setError(null);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError("Search failed");
      });

    return () => {
      controller.abort();
    };
  }, [query]);

  function handleChange(value: string) {
    setQuery(value);
    if (!value) {
      setResults(null);
      setError(null);
    }
  }

  return (
    <section>
      <h2>Race condition demo</h2>
      <p>
        Type "a" then quickly type "b". The slow "a" request should not overwrite
        the fast "b" result.
      </p>
      <label htmlFor="race-query">Search</label>
      <input
        id="race-query"
        value={query}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Type a, then quickly b"
      />
      {error && <p role="alert">{error}</p>}
      {results && (
        <div>
          <p>Result for: {results.query}</p>
          <ul>
            {results.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}