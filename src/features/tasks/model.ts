export type TaskStatus = "todo" | "in_progress" | "done";

export type Priority = "low" | "medium" | "high";

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  createdAt: string;
}

export type NewTaskInput = Omit<Task, "id" | "createdAt">;

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export function isTaskStatus(value: unknown): value is TaskStatus {
  return value === "todo" || value === "in_progress" || value === "done";
}

export function isPriority(value: unknown): value is Priority {
  return value === "low" || value === "medium" || value === "high";
}

export function createTask(input: NewTaskInput, id: string): Task {
  return {
    ...input,
    id,
    createdAt: new Date().toISOString(),
  };
}

export function validateNewTask(input: NewTaskInput): string[] {
  const errors: string[] = [];

  if (!input.title.trim()) {
    errors.push("Title is required");
  }

  if (input.title.trim().length > 120) {
    errors.push("Title must be 120 characters or fewer");
  }

  if (!isTaskStatus(input.status)) {
    errors.push("Invalid status");
  }

  if (!isPriority(input.priority)) {
    errors.push("Invalid priority");
  }

  return errors;
}