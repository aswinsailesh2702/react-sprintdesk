import { useState } from "react";
import { useTasks } from "../TasksContext";
import { useTaskFilters } from "../../../hooks/useTaskFilters";
import { TaskForm } from "../TaskForm";
import { STATUS_LABELS, PRIORITY_LABELS } from "../model";
import type { NewTaskInput, Task, TaskStatus, Priority } from "../model";

export function TaskList() {
  const { tasks, dispatch } = useTasks();
  const {
    search,
    setSearch,
    status,
    setStatus,
    priority,
    setPriority,
    sortBy,
    setSortBy,
    filtered,
    counts,
  } = useTaskFilters(tasks);

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);

  function handleCreate(input: NewTaskInput) {
    dispatch({ type: "add", payload: { id: crypto.randomUUID(), input } });
    setShowForm(false);
  }

  function handleUpdate(input: NewTaskInput) {
    if (!editing) return;
    dispatch({ type: "update", payload: { id: editing.id, updates: input } });
    setEditing(null);
  }

  function handleDelete(id: string) {
    dispatch({ type: "delete", payload: { id } });
  }

  function handleMove(id: string, next: TaskStatus) {
    dispatch({ type: "move", payload: { id, status: next } });
  }

  return (
    <main className="page">
      <header className="page-header">
        <h1>SprintDesk</h1>
        <p>
          {counts.todo} to do · {counts.in_progress} in progress · {counts.done} done ·{" "}
          {counts.total} total
        </p>
      </header>

      <div className="toolbar">
        <div className="field search">
          <label htmlFor="search">Search</label>
          <input
            id="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title"
          />
        </div>

        <div className="field">
          <label htmlFor="status-filter">Status</label>
          <select
            id="status-filter"
            value={status}
            onChange={(e) => setStatus(e.target.value as TaskStatus | "all")}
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
            onChange={(e) => setPriority(e.target.value as Priority | "all")}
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
            onChange={(e) => setSortBy(e.target.value as "priority" | "createdAt")}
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

      {filtered.length === 0 ? (
        <div className="empty-state">No tasks match your filters.</div>
      ) : (
        <ul className="task-list">
          {filtered.map((task) => (
            <li key={task.id} className="task-card">
              {editing?.id === task.id ? (
                <div className="task-form inline">
                  <TaskForm
                    initialValues={{
                      title: task.title,
                      description: task.description,
                      status: task.status,
                      priority: task.priority,
                    }}
                    onSubmit={handleUpdate}
                    onCancel={() => setEditing(null)}
                    submitLabel="Save changes"
                  />
                </div>
              ) : (
                <>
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
                    <button type="button" onClick={() => setEditing(task)}>
                      Edit
                    </button>
                    <button type="button" onClick={() => handleDelete(task.id)}>
                      Delete
                    </button>
                    <select
                      aria-label={`Move ${task.title}`}
                      value={task.status}
                      onChange={(e) => handleMove(task.id, e.target.value as TaskStatus)}
                    >
                      <option value="todo">To Do</option>
                      <option value="in_progress">In Progress</option>
                      <option value="done">Done</option>
                    </select>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}