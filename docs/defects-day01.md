# Day 1 – Defects

Documentation of the five seeded defects in `BrokenTaskList.tsx`, their symptoms, and the fixes applied. Each fix is protected by a test in `src/features/tasks/components/BrokenTaskList.test.tsx`.

## 1. State mutation in `addTask`

**Symptom:** Adding a task by typing a title and pressing Add would sometimes not appear in the list. The original `initialTasks` array passed in as a prop was also being modified behind the scenes.

**Root cause:** `tasks.push(newTask)` mutated the existing array, then `setTasks(tasks)` passed the same array reference back to React. React compares by reference, so it could not detect a change and skipped re-rendering. It also violated the rule that props and state must be treated as immutable.

**Fix:** Replaced with `setTasks([...tasks, newTask])`, which creates a new array and leaves the old one untouched.

**Test:** `BrokenTaskList — addTask > adds a new task without mutating the original array`. Fails before the fix because `seedTasks` gains a third item; passes after because the prop stays at two items.

## 2. Index keys in the task list

**Symptom:** Typing a note into one row's Notes field and then deleting an earlier row caused the note to appear on a different task.

**Root cause:** `key={index}` told React to identify each list item by position. When a row was deleted, the surviving rows shifted position, and React reused the DOM elements at each position — including their uncontrolled input contents — for whichever task ended up there.

**Fix:** Changed to `key={task.id}`. React now matches DOM elements by task identity, so each task keeps its own note input regardless of reordering or deletion.

**Test:** `BrokenTaskList — stable keys > keeps notes attached to their task when a preceding row is deleted`. Types "hello" into the second row's Notes, deletes the first row, asserts the note is still on the correct task.

## 3. Duplicated derived state: `completedCount`

**Symptom:** The "X of Y completed" header drifted out of sync with the actual list. Toggling a task to done and back to not-done caused the count to keep climbing instead of returning to its previous value.

**Root cause:** `completedCount` was stored in its own `useState` and manually incremented in `toggleTask` with `setCompletedCount(completedCount + 1)`. It was never decremented when a task was un-completed, so the count only ever went up. This is duplicated derived state — a value that can be computed from `tasks` but is stored separately and allowed to drift.

**Fix:** Removed the `completedCount` state entirely. Computed it during render: `const completedCount = tasks.filter((t) => t.done).length;`.

**Test:** `BrokenTaskList — completed count > does not inflate the count when un-completing a task`. Asserts the header reads 1 of 2, then 0 of 2, then 1 of 2 as the task is toggled off and on.

## 4. Unnecessary effect and duplicated derived state: `visibleTasks`

**Symptom:** With the "Show completed" checkbox unchecked, adding a new task did not update the visible list. The new task was silently added to `tasks` but never appeared on screen until the filter was toggled.

**Root cause:** `visibleTasks` was stored in state and kept in sync with `tasks` and `showCompleted` via a `useEffect` whose dependency array was only `[showCompleted]`. When `tasks` changed but `showCompleted` did not, the effect did not run, so `visibleTasks` went stale. The effect was also unnecessary: filtering is pure derivation, not a side effect.

**Fix:** Removed the `visibleTasks` state and the effect entirely. Derived it during render: `const visibleTasks = showCompleted ? tasks : tasks.filter((t) => !t.done);`.

**Test:** `BrokenTaskList — show completed filter > shows newly added tasks while the filter is off`. Unchecks the filter, adds a task, asserts it appears.

## 5. Prop mutation in `sortByPriority`

**Symptom:** After sorting by priority, any tasks the user had added were discarded and the list reverted to the original three tasks in priority order.

**Root cause:** `sortByPriority` called `initialTasks.sort(...)`, which mutates the `initialTasks` prop array in place. It then did `setTasks([...initialTasks])`, replacing `tasks` with the (now sorted) original prop, discarding every task added since. Mutating a prop is a React anti-pattern — props must be read-only from the child's perspective.

**Fix:** Replaced with `setTasks([...tasks].sort(...))`. This sorts a copy of the current `tasks` state and leaves `initialTasks` untouched. Added tasks now survive sorting.

**Test:** `BrokenTaskList — sortByPriority > does not mutate the initialTasks prop` and `keeps newly added tasks after sorting`. The first compares `seedTasks` against a deep copy after clicking sort; the second adds a task, sorts, and asserts the task is still visible.