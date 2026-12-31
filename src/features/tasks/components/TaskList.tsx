import { useMemo, useState } from "react";
import { useTasksQuery } from "../api/useTasksQuery";
import {
  useCreateTask,
  useToggleTaskStatus,
  useDeleteTask,
  useUpdateTask,
} from "../api/useTaskMutations";
import { TaskForm } from "./TaskForm";
import { useUrlParam } from "../../../shared/lib/useUrlParam";
import { useDebouncedValue } from "../../../shared/lib/useDebouncedValue";
import { STATUS_LABELS, PRIORITY_LABELS } from "../model/model";
import type { NewTaskInput, Task, TaskStatus, Priority } from "../model/model";

const PRIORITY_RANK: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function TaskList() {
  const [searchInput, setSearchInput] = useUrlParam("search", "");
  const [status, setStatus] = useUrlParam("status", "all");
  const [priority, setPriority] = useUrlParam("priority", "all");
  const [sortBy, setSortBy] = useState<"createdAt" | "priority">("createdAt");

  const search = useDebouncedValue(searchInput, 250);

  const query = useTasksQuery({
    status: status as TaskStatus | "all",
    priority: priority as Priority | "all",
    search,
  });

  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const toggleStatus = useToggleTaskStatus();
  const deleteTask = useDeleteTask();

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmCompleteId, setConfirmCompleteId] = useState<string | null>(null);

  function handleCreate(input: NewTaskInput) {
    return createTask.mutateAsync(input).then(() => {
      setShowForm(false);
    });
  }

  function handleUpdate(input: NewTaskInput) {
    if (!editingTask) return Promise.resolve();
    return updateTask
      .mutateAsync({ id: editingTask.id, updates: input })
      .then(() => {
        setEditingTask(null);
      });
  }

  function handleComplete(task: Task) {
    if (task.status === "todo") {
      setConfirmCompleteId(task.id);
    } else {
      toggleStatus.mutate({
        id: task.id,
        status: task.status === "done" ? "todo" : "done",
      });
    }
  }

  function confirmComplete(task: Task) {
    toggleStatus.mutate({ id: task.id, status: "done" });
    setConfirmCompleteId(null);
  }

  function handleDelete(taskId: string) {
    setConfirmDeleteId(taskId);
  }

  function confirmDelete() {
    if (confirmDeleteId) {
      deleteTask.mutate(confirmDeleteId);
      setConfirmDeleteId(null);
    }
  }

  function clearFilters() {
    setSearchInput("");
    setStatus("all");
    setPriority("all");
  }

  const allTasks = useMemo(() => query.data ?? [], [query.data]);

  const tasks = useMemo(() => {
    return [...allTasks].sort((a, b) => {
      if (sortBy === "priority") {
        return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [allTasks, sortBy]);

  const counts = useMemo(
    () => ({
      todo: allTasks.filter((t) => t.status === "todo").length,
      in_progress: allTasks.filter((t) => t.status === "in_progress").length,
      done: allTasks.filter((t) => t.status === "done").length,
      highNotDone: allTasks.filter(
        (t) => t.priority === "high" && t.status !== "done"
      ).length,
      total: allTasks.length,
    }),
    [allTasks]
  );

  if (query.isLoading) {
    return <p>Loading tasks…</p>;
  }

  if (query.isError) {
    return (
      <div role="alert" className="empty-state">
        <p>Failed to load tasks: {query.error.message}</p>
        <button type="button" onClick={() => query.refetch()}>
          Retry
        </button>
      </div>
    );
  }

  const hasFilters =
    searchInput !== "" || status !== "all" || priority !== "all";

  return (
    <main className="page">
      <header className="page-header">
        <h1>SprintDesk</h1>
        <p>
          {counts.todo} to do · {counts.in_progress} in progress · {counts.done} done ·{" "}
          {counts.total} total · {counts.highNotDone} high priority not done
        </p>
      </header>

      <div className="toolbar">
        <div className="field search">
          <label htmlFor="search">Search</label>
          <input
            id="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by title or description"
          />
        </div>

        <div className="field">
          <label htmlFor="status-filter">Status</label>
          <select
            id="status-filter"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="all">All</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="priority-filter">Priority</label>
          <select
            id="priority-filter"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="all">All</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="sort-by">Sort</label>
          <select
            id="sort-by"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "createdAt" | "priority")}
          >
            <option value="createdAt">Date created</option>
            <option value="priority">Priority</option>
          </select>
        </div>

        <div className="field action">
          <button className="primary-button" type="button" onClick={() => setShowForm(true)}>
            New task
          </button>
        </div>
      </div>

      {showForm && (
        <div className="task-form">
          <TaskForm
            onSubmit={handleCreate}
            onCancel={() => setShowForm(false)}
            submitLabel="Add task"
          />
        </div>
      )}

      {editingTask && (
        <div className="task-form">
          <TaskForm
            initialValues={{
              title: editingTask.title,
              description: editingTask.description,
              status: editingTask.status,
              priority: editingTask.priority,
            }}
            onSubmit={handleUpdate}
            onCancel={() => setEditingTask(null)}
            submitLabel="Save changes"
          />
        </div>
      )}

      {tasks.length === 0 ? (
        hasFilters ? (
          <div className="empty-state">
            <p>No tasks match your filters.</p>
            <button type="button" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        ) : (
          <div className="empty-state">No tasks yet.</div>
        )
      ) : (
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
                {confirmDeleteId === task.id ? (
                  <>
                    <span role="status">Confirm delete?</span>
                    <button type="button" onClick={confirmDelete}>
                      Yes
                    </button>
                    <button type="button" onClick={() => setConfirmDeleteId(null)}>
                      No
                    </button>
                  </>
                ) : confirmCompleteId === task.id ? (
                  <>
                    <span role="status">Complete without "in progress"?</span>
                    <button type="button" onClick={() => confirmComplete(task)}>
                      Yes
                    </button>
                    <button type="button" onClick={() => setConfirmCompleteId(null)}>
                      No
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setEditingTask(task)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={toggleStatus.isPending}
                      onClick={() => handleComplete(task)}
                    >
                      {task.status === "done" ? "Reopen" : "Complete"}
                    </button>
                    <button
                      type="button"
                      disabled={deleteTask.isPending}
                      onClick={() => handleDelete(task.id)}
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}