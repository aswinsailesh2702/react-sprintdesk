# Day 4 – Performance Notes

## Setup

Added a `?seed=N` query param to the mock API (`src/mocks/handlers.ts`) so the list can load 500 generated tasks. Navigate to `http://localhost:5173/?seed=500`.

## Profiling

Used the React DevTools Profiler. Recorded the initial mount with 500 tasks.

### Initial mount with 500 tasks
- 1 commit
- Render: 4.8ms
- TaskList: 2.6ms of the tree
- Well under the 16ms frame budget

## Observations

- 500 rows render in a single commit on mount
- TaskList is the heaviest component — 2.6ms of the 4.8ms tree
- The `[...allTasks].sort(...)` and the counts object run on every render, not just when tasks or sort order change
- The debounced search means the query fires once after typing stops rather than on every keystroke
- No wasted re-renders observed in the sampled interactions

## Changes

Wrapped the sort and counts in `TaskList` with `useMemo` so they recompute only when `tasks` or `sortBy` change, not on every render triggered by the search input. At 500 rows the sort runs 500 × log(500) comparisons per recompute — skipping the recompute on unrelated renders is a measurable saving.