# SprintDesk Lite — Acceptance Criteria

Given/When/Then criteria for every functional requirement in the product brief. Ambiguities resolved under Open questions.

## 1. Create task

**Given** the task list is visible
**When** the user clicks "New task"
**Then** a form appears with Title, Description, Status (default "todo"), Priority (default "medium")

**Given** the form is open
**When** the user submits a title of 3–100 characters after trimming
**Then** the task is created with status "todo" and appears in the list

**Given** the form is open
**When** the user submits a title shorter than 3 characters after trim
**Then** submission is blocked, the title input has `aria-invalid="true"`, an error is shown, and the error is linked via `aria-describedby`

**Given** the form is open
**When** the user submits a title longer than 100 characters
**Then** submission is blocked with an inline error

**Given** the form is open
**When** the user enters a description longer than 1000 characters
**Then** submission is blocked with an inline error

**Given** the form is open
**When** the user clicks Cancel
**Then** the form closes without creating a task

## 2. Edit task

**Given** a task exists
**When** the user clicks "Edit"
**Then** a form opens pre-filled with the task's current values

**Given** the edit form is open
**When** the user changes any field and saves
**Then** the task is updated and the new values appear in the list

**Given** the edit form is open
**When** the user clicks Cancel
**Then** the form closes and the task is unchanged

## 3. Status transitions

**Given** a task has status "todo"
**When** the user moves it to "in_progress"
**Then** the status updates optimistically and persists

**Given** a task has status "in_progress"
**When** the user moves it to "done"
**Then** the status updates optimistically and persists

**Given** a task has status "done"
**When** the user moves it to "in_progress"
**Then** the status updates optimistically and persists

**Given** a task has status "todo"
**When** the user tries to move it directly to "done"
**Then** a confirmation is shown; the change applies only after confirmation

**Given** a status change request fails
**When** the API returns an error
**Then** the status rolls back and an error message is shown

## 4. Delete task

**Given** a task exists
**When** the user clicks "Delete"
**Then** a confirmation is shown before deletion

**Given** the confirmation is shown
**When** the user confirms
**Then** the task is deleted from the list and the API

**Given** the confirmation is shown
**When** the user cancels
**Then** the task is not deleted

## 5. Search

**Given** tasks exist
**When** the user types in the search input
**Then** the list filters to tasks whose title or description contains the search text, case-insensitively

**Given** the user is typing
**Then** the filter applies after a short debounce — not on every keystroke

## 6. Filters

**Given** tasks exist
**When** the user selects a status filter
**Then** only tasks with that status are shown

**Given** tasks exist
**When** the user selects a priority filter
**Then** only tasks with that priority are shown

**Given** search, status, and priority are all active
**When** the list renders
**Then** all three combine — only tasks matching every condition are shown

**Given** active filters are set
**When** the page reloads with the same URL
**Then** the same filters remain active (URL search params)

**Given** filtered results are shown
**When** the user clicks "Clear filters"
**Then** all filters reset and the full list appears

## 7. Sort

**Given** tasks exist
**When** sort is "created date"
**Then** tasks are sorted newest first

**Given** tasks exist
**When** sort is "priority"
**Then** tasks are sorted high first, then medium, then low

**Given** no sort chosen
**Then** the default is created date, newest first

## 8. Dashboard counts

**Given** any set of tasks
**Then** the dashboard shows counts per status and a count of high-priority tasks that are not done

**Given** a filter is active
**Then** the counts reflect all tasks, not just the filtered list

## 9. Empty states

**Given** no tasks exist at all
**Then** the message reads "No tasks yet" (distinct from the filtered-empty message)

**Given** tasks exist but none match the filters
**Then** the message reads "No tasks match your filters" and a "Clear filters" button is shown

## 10. Persistence

**Given** a task was created or edited
**When** the page refreshes
**Then** the task is still present with the same values

## Non-functional

**Given** any interactive control
**When** the user navigates by keyboard
**Then** the control is reachable and operable with a visible focus outline

**Given** a validation error
**Then** it is linked via `aria-describedby` and announced via `role="alert"`

**Given** a save fails
**Then** the user's input is preserved and a retry is offered

**Given** 500 tasks
**Then** the UI stays responsive

**Given** the test suite
**Then** at least 30 tests pass and statement coverage of `src/features` is at least 80%

## Open questions

### Q1 — What happens to an open edit form if the task is deleted elsewhere?

Assumed: the form stays open; on save the API returns 404 and the user sees an error. We don't detect deletion while the form is open. A future improvement would subscribe to task changes.

### Q2 — Whole words or substrings for search?

Assumed: substrings. "ship" matches "Ship feature" and "Shipment".

### Q3 — Should the high-priority-not-done count respect the current filters?

Assumed: no. The brief says "Counts reflect all tasks, not just the filtered list". This includes the high-priority-not-done count.

### Q4 — Does "after trimming" apply to length checks?

Assumed: yes. The title is trimmed before the 3–100 check.

### Q5 — Status transition confirmation — per task or global?

Assumed: per task. The confirmation appears for the specific move.

### Q6 — Delete confirmation — how?

Assumed: inline in the row ("Confirm delete?" with Yes/No), not a modal. Future change could move to a modal with focus management.

### Q7 — Sort before or after filtering?

Assumed: filter first, then sort.

### Q8 — Does editing a status through the edit form also trigger the todo→done confirmation?

Assumed: yes. The rule is about the transition, regardless of the UI path.

### Q9 — What counts as "high priority"?

Assumed: `priority === "high"` and `status !== "done"`. Both todo and in_progress count.