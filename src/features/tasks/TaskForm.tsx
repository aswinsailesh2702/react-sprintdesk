import { useState, type FormEvent } from "react";
import type { NewTaskInput, Priority, TaskStatus } from "./model";
import { PRIORITY_LABELS, STATUS_LABELS } from "./model";

interface TaskFormProps {
  initialValues?: NewTaskInput;
  onSubmit: (input: NewTaskInput) => void;
  onCancel?: () => void;
  submitLabel?: string;
}

const EMPTY: NewTaskInput = {
  title: "",
  description: "",
  status: "todo",
  priority: "medium",
};

function validate(values: NewTaskInput): Record<string, string> {
  const next: Record<string, string> = {};
  const title = values.title.trim();
  if (title.length < 3) next.title = "Title must be at least 3 characters";
  if (title.length > 100) next.title = "Title must be 100 characters or fewer";
  return next;
}

export function TaskForm({
  initialValues,
  onSubmit,
  onCancel,
  submitLabel = "Add task",
}: TaskFormProps) {
  const [draft, setDraft] = useState<NewTaskInput>(initialValues ?? EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    const nextErrors = validate(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSubmit({
      ...draft,
      title: draft.title.trim(),
      description: draft.description.trim(),
    });
    setDraft(EMPTY);
    setErrors({});
    setSubmitted(false);
  }

  function update<K extends keyof NewTaskInput>(key: K, value: NewTaskInput[K]) {
    const next = { ...draft, [key]: value };
    setDraft(next);
    if (submitted) setErrors(validate(next));
  }

  function handleTitleBlur() {
    setErrors(validate(draft));
  }

  return (
    <form onSubmit={handleSubmit} aria-label="Task form">
      <div className="field">
        <label htmlFor="task-title">Title</label>
        <input
          id="task-title"
          value={draft.title}
          onChange={(e) => update("title", e.target.value)}
          onBlur={handleTitleBlur}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? "task-title-error" : undefined}
        />
        {errors.title && (
          <p id="task-title-error" className="error">
            {errors.title}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="task-description">Description</label>
        <textarea
          id="task-description"
          value={draft.description}
          onChange={(e) => update("description", e.target.value)}
        />
      </div>

      <div className="field">
        <label htmlFor="task-status">Status</label>
        <select
          id="task-status"
          value={draft.status}
          onChange={(e) => update("status", e.target.value as TaskStatus)}
        >
          {(Object.keys(STATUS_LABELS) as TaskStatus[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="task-priority">Priority</label>
        <select
          id="task-priority"
          value={draft.priority}
          onChange={(e) => update("priority", e.target.value as Priority)}
        >
          {(Object.keys(PRIORITY_LABELS) as Priority[]).map((p) => (
            <option key={p} value={p}>
              {PRIORITY_LABELS[p]}
            </option>
          ))}
        </select>
      </div>

      <div className="form-actions">
        <button type="submit">{submitLabel}</button>
        {onCancel && (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}