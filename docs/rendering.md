# Day 1 – Rendering Model Experiments

## 1. State snapshot

**What I did:** With three `setCount((c) => c + 1)` calls, clicked "Add 3". Then changed them to three `setCount(count + 1)` calls and clicked again.

**What I saw:** Updater version: count went from 0 to 3. Direct-value version: count went from 0 to 1.

**Why:** `count` is a constant captured from the current render and does not change inside the handler. All three `setCount(count + 1)` calls compute `0 + 1 = 1`, so the final state is 1. The updater form queues functions that each receive the previous pending value, so 0 → 1 → 2 → 3.

## 2. Batching

**What I did:** Opened the React DevTools Profiler, started profiling, clicked "Update both" once (which calls setA, setB, and setClicks), and stopped profiling.

**What I saw:** A single commit in the Profiler. The commit information panel showed "Batching" as the cause, one render (2.5ms), and both a and b updated together.

**Why:** React batches multiple state updates within a single event handler into one render and one commit. The three setter calls are applied together in a single pass.

## 3. Key reset

**What I did:** Typed "hello" into the input, then clicked "Reset counter via key", which changes the `key` prop on `<Counter />`.

**What I saw:** The input cleared.

**Why:** When a component's key changes, React treats it as a different component: it unmounts the old one and mounts a fresh one. State is not preserved across a key change.

## 4. Identity by position

**What I did:** Typed "hello" into the first input, then clicked "Toggle first child", which removes the first `<Counter />`.

**What I saw:** The text "hello" disappeared. The remaining input showed empty state.

**Why:** React tracks state by position in the tree, and when a child unmounts, the state at that position is discarded. The second `<Counter />` shifts up into the first position as a fresh component with its own empty state — it does not inherit the removed child's state. Giving list items stable `key` props prevents this, because the key tells React "this is the same logical item even if it moves."

## 5. Strict Mode

**What I did:** Opened the console and refreshed the page, then clicked "Increment".

**What I saw:** "Effect ran" printed twice on mount. Each click also printed twice.

**Why:** In development, React StrictMode intentionally runs effects twice (mount, unmount, mount) to surface missing cleanup logic. This does not happen in production builds. It is a development-only check, not a bug.