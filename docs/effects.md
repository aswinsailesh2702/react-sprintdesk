# Day 2 – Effect Discipline

Documentation of the three seeded Effect bugs in `effect-exercises.tsx`, their symptoms, causes, and fixes. Each is protected by a test in `src/exercises/effect-exercises.test.tsx`.

## 1. ConnectionStatus — missing cleanup

**Symptom:** Mounting and unmounting the component repeatedly accumulated `online` and `offline` event listeners. The test asserted 2 removals on unmount and got 0.

**Root cause:** The `useEffect` added two window listeners but returned no cleanup function, so React had nothing to run when the component unmounted. Every mount left two listeners permanently attached.

**Fix:** Return a cleanup function from the effect that calls `removeEventListener` for both listeners.

**Test:** `ConnectionStatus > removes online and offline listeners on unmount`.

## 2. FocusTimer — stale closure

**Symptom:** The counter incremented from 0 to 1 and then stayed at "1s focused" forever, no matter how long the timer ran.

**Root cause:** The interval callback read `seconds` from the closure of the render where the interval was created. Because `seconds` was not in the dependency array, the effect never re-ran, so the callback always saw `seconds = 0` and set it to `0 + 1 = 1`. Each tick re-set the same value.

**Fix:** Use the updater form `setSeconds((s) => s + 1)`, which receives the current value from React instead of a captured stale one.

**Test:** `FocusTimer > increments the counter every second`.

## 3. TaskQuickFind — Effect that shouldn't exist

**Symptom:** The test suite hung and never terminated. In the browser, typing caused continuous re-renders and the page became unresponsive.

**Root cause:** Two problems in one. `options` was a new object literal on every render, so the dependency array `[tasks, options]` changed every render and the effect re-ran every render. The effect called `setMatches`, which triggered another render, which produced a new `options`, which re-ran the effect — an infinite loop. Separately, `matches` was derived state: it is always a pure function of `tasks` and `query`, so storing it in state duplicated information and invited drift.

**Fix:** Deleted the effect and the `matches` state. `matches` is now computed during render: `const matches = tasks.filter(...)`. This removes the loop and the duplicated state together. This is the "You Might Not Need an Effect" case — filtering is derivation, not synchronisation.

**Test:** `TaskQuickFind > filters tasks by case-insensitive title match`.