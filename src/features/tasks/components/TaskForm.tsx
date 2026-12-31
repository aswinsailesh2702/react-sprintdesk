import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { newTaskInputSchema, type TaskInput } from "../api/schemas";
import { PRIORITY_LABELS, STATUS_LABELS } from "../model/model";
import { ApiError } from "../../../shared/lib/http";
import type { Priority, TaskStatus } from "../model/model";

interface TaskFormProps {
  initialValues?: TaskInput;
  onSubmit: (input: TaskInput) => Promise<void> | void;
  onCancel?: () => void;
  submitLabel?: string;
}

const EMPTY: TaskInput = {
  title: "",
  description: "",
  status: "todo",
  priority: "medium",
};

export function TaskForm({
  initialValues,
  onSubmit,
  onCancel,
  submitLabel = "Add task",
}: TaskFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setError,
  } = useForm<TaskInput>({
    resolver: zodResolver(newTaskInputSchema),
    defaultValues: initialValues ?? EMPTY,
    mode: "onBlur",
  });

  async function submit(values: TaskInput) {
    try {
      await onSubmit({
        ...values,
        title: values.title.trim(),
        description: values.description.trim(),
      });
      reset(EMPTY);
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        for (const [field, message] of Object.entries(err.errors)) {
          setError(field as keyof TaskInput, { message });
        }
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} aria-label="Task form">
      <div className="field">
        <label htmlFor="task-title">Task title</label>
        <input
          id="task-title"
          {...register("title")}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? "task-title-error" : undefined}
        />
        {errors.title && (
          <p id="task-title-error" className="error" role="alert">
            {errors.title.message}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="task-due-date">Due date</label>
        <input id="task-due-date" type="date" {...register("dueDate")} />
      </div>

      <div className="field">
        <label htmlFor="task-description">Description</label>
        <textarea id="task-description" {...register("description")} />
      </div>

      <div className="field">
        <label htmlFor="task-status">Status</label>
        <select id="task-status" {...register("status")}>
          {(Object.keys(STATUS_LABELS) as TaskStatus[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="task-priority">Priority</label>
        <select id="task-priority" {...register("priority")}>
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