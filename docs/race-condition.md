# Day 3 – Race Condition Notes

## The bug

Fetching data inside `useEffect` without cleanup produces a race condition when the input changes faster than the request resolves.

If the user types "a" and then quickly types "b", two requests are in flight at once. Whichever one resolves last writes to state, so if the "a" request is slower, the UI shows results for "a" even though the input says "b".

## The naive version

```tsx
useEffect(() => {
  if (!query) return;
  fetch(`/api/search?q=${query}`)
    .then((r) => r.json())
    .then((data) => setResults(data));
}, [query]);