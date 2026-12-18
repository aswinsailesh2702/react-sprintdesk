import { useTasksQuery } from "./useTasksQuery";
import { useToggleTaskStatus, useDeleteTask } from "./useTaskMutations";
import { STATUS_LABELS, PRIORITY_LABELS } from "./model";
import type { Task, TaskStatus } from "./model";

interface TaskListWithQueryProps {
  status?: TaskStatus | "all";
  priority?: "low" | "medium" | "high" | "all";
  search?: string;
}

export function TaskListWithQuery({
  status = "all",
  priority = "all",
  search = "",
}: TaskListWithQueryProps) {
  const query = useTasksQuery({ status, priority, search });
  const toggle = useToggleTaskStatus();
  const remove = useDeleteTask();

  if (query.isLoading) {
    return <p>Loading tasks…</p>;
  }

  if (query.isError) {
    return (
      <div role="alert">
        <p>Failed to load tasks: {query.error.message}</p>
        <button type="button" onClick={() => query.refetch()}>
          Retry
        </button>
      </div>
    );
  }

  const tasks: Task[] = query.data ?? [];

  if (tasks.length === 0) {
    return <p>No tasks match your filters.</p>;
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <li key={task.id} className="task-card">
          <div className="content">
            <h2>{task.title}</h2>
            {task.description && <p className="description">{task.description}</p>}
          </div>
          <div className="meta">
            <span className={`badge status-${task.status}`}>
              {STATUS_LABELS[task.status]}
            </span>
            <span className={`badge priority-${task.priority}`}>
              {PRIORITY_LABELS[task.priority]}
            </span>
          </div>
          <div className="task-actions">
            <button
              type="button"
              disabled={toggle.isPending}
              onClick={() =>
                toggle.mutate({
                  id: task.id,
                  status: task.status === "done" ? "todo" : "done",
                })
              }
            >
              {task.status === "done" ? "Mark todo" : "Mark done"}
            </button>
            <button
              type="button"
              disabled={remove.isPending}
              onClick={() => remove.mutate(task.id)}
            >
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}