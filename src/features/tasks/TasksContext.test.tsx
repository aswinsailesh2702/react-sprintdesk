import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TasksProvider } from "./TasksProvider";
import { useTasks } from "./TasksContext";
import type { Task } from "./model";

const seed: Task[] = [
  {
    id: "1",
    title: "Write tests",
    description: "",
    status: "todo",
    priority: "medium",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

function Consumer() {
  const { tasks, dispatch } = useTasks();
  return (
    <div>
      <p>Count: {tasks.length}</p>
      <button
        onClick={() =>
          dispatch({
            type: "add",
            payload: {
              id: "2",
              input: { title: "New", description: "", status: "todo", priority: "low" },
            },
          })
        }
      >
        Add
      </button>
    </div>
  );
}

describe("TasksProvider", () => {
  it("provides tasks and a dispatch to consumers", async () => {
    const user = userEvent.setup();
    render(
      <TasksProvider initialTasks={seed}>
        <Consumer />
      </TasksProvider>
    );

    expect(screen.getByText("Count: 1")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Add" }));
    expect(screen.getByText("Count: 2")).toBeInTheDocument();
  });

  it("throws a helpful error when useTasks is used outside the provider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Consumer />)).toThrow(
      "useTasksState must be used inside a TasksProvider"
    );
    spy.mockRestore();
  });
});