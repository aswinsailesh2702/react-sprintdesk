# Day 2 – SprintDesk State Map

## State owned by the tasks reducer

| Value | Owner | Type | Notes |
|---|---|---|---|
| `tasks` | `TasksProvider` (useReducer) | `Task[]` | The single source of truth for all tasks. Persisted to `localStorage`. |

## State owned by the UI (filter/search/sort)

| Value | Owner | Type | Notes |
|---|---|---|---|
| `search` | `TaskList` (useState) | `string` | User's search query. Raw value; the debounced value is what the filter uses. |
| `statusFilter` | `TaskList` (useState) | `TaskStatus \| "all"` | Selected status filter. |
| `priorityFilter` | `TaskList` (useState) | `Priority \| "all"` | Selected priority filter. |
| `sortBy` | `TaskList` (useState) | `"priority" \| "createdAt"` | Sort mode. |

## State owned by the form

| Value | Owner | Type | Notes |
|---|---|---|---|
| `draft` | `TaskForm` (useState) | `NewTaskInput` | Controlled input values while creating or editing. |
| `errors` | `TaskForm` (useState) | `Record<string, string>` | Field-level validation errors. |
| `submitted` | `TaskForm` (useState) | `boolean` | Whether the user has attempted a submit (controls when errors show). |

## Derived values (not state)

| Value | Derived from | Computed where |
|---|---|---|
| `filteredTasks` | `tasks`, `search` (debounced), `statusFilter`, `priorityFilter`, `sortBy` | `TaskList` during render |
| `statusCounts` | `tasks` | `TaskList` during render |
| `completedCount` | `tasks` | `TaskList` during render |
| `isEditing` | `editingId !== null` | `TaskForm` during render |
| `visibleTasks` | `filteredTasks` | `TaskList` during render |

## Persisted to localStorage

| Key | Shape | Owner |
|---|---|---|
| `sprintdesk.tasks` | `Task[]` | `TasksProvider` — written by an Effect, read on initial mount |

## Deliberately NOT state

- The filtered/sorted list — computed during render, never stored.
- Status counts — computed during render.
- Whether the form is valid — computed from `draft` and `errors`, not stored.
- The debounced search value — owned by `useDebouncedValue`, not the filter component.