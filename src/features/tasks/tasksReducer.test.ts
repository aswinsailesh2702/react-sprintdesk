import { describe, it, expect } from "vitest";
import { tasksReducer, type TaskAction } from "./tasksReducer";
import type { Task } from "./model";

const base: Task = {
  id: "1",
  title: "Write tests",
  description: "Cover the reducer",
  status: "todo",
  priority: "medium",
  createdAt: "2026-01-01T00:00:00.000Z",
};

describe("tasksReducer", () => {
  it("adds a task", () => {
    const action: TaskAction = {
      type: "add",
      payload: {
        id: "2",
        input: {
          title: "New task",
          description: "",
          status: "todo",
          priority: "low",
        },
      },
    };
    const result = tasksReducer([base], action);
    expect(result).toHaveLength(2);
    expect(result[1].id).toBe("2");
    expect(result[1].title).toBe("New task");
    expect(typeof result[1].createdAt).toBe("string");
  });

  it("updates a task without mutating the original", () => {
    const action: TaskAction = {
      type: "update",
      payload: { id: "1", updates: { title: "Renamed" } },
    };
    const result = tasksReducer([base], action);
    expect(result[0].title).toBe("Renamed");
    expect(base.title).toBe("Write tests");
  });

  it("deletes a task", () => {
    const action: TaskAction = { type: "delete", payload: { id: "1" } };
    expect(tasksReducer([base], action)).toEqual([]);
  });

  it("moves a task to a new status", () => {
    const action: TaskAction = {
      type: "move",
      payload: { id: "1", status: "done" },
    };
    const result = tasksReducer([base], action);
    expect(result[0].status).toBe("done");
  });

  it("replaces all tasks", () => {
    const action: TaskAction = { type: "replaceAll", payload: { tasks: [] } };
    expect(tasksReducer([base], action)).toEqual([]);
  });
});