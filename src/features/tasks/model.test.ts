import { describe, it, expect } from "vitest";

import {
  STATUS_LABELS,
  PRIORITY_LABELS,
  isTaskStatus,
  isPriority,
  createTask,
  validateNewTask,
} from "./model";

describe("task model", () => {
  it("labels every status", () => {
    expect(STATUS_LABELS.todo).toBe("To Do");
    expect(STATUS_LABELS.in_progress).toBe("In Progress");
    expect(STATUS_LABELS.done).toBe("Done");
  });

  it("labels every priority", () => {
    expect(PRIORITY_LABELS.low).toBe("Low");
    expect(PRIORITY_LABELS.medium).toBe("Medium");
    expect(PRIORITY_LABELS.high).toBe("High");
  });

  it("narrows task statuses", () => {
    expect(isTaskStatus("todo")).toBe(true);
    expect(isTaskStatus("done")).toBe(true);
    expect(isTaskStatus("blocked")).toBe(false);
    expect(isTaskStatus(42)).toBe(false);
  });

  it("narrows priorities", () => {
    expect(isPriority("high")).toBe(true);
    expect(isPriority("urgent")).toBe(false);
  });

  it("creates a task with id and createdAt", () => {
    const task = createTask(
      {
        title: "Write tests",
        description: "Cover the model",
        status: "todo",
        priority: "medium",
      },
      "task-1"
    );

    expect(task.id).toBe("task-1");
    expect(task.title).toBe("Write tests");
    expect(typeof task.createdAt).toBe("string");
  });

  it("rejects an empty title", () => {
    const errors = validateNewTask({
      title: "   ",
      description: "",
      status: "todo",
      priority: "low",
    });

    expect(errors).toContain("Title is required");
  });

  it("accepts a valid input", () => {
    const errors = validateNewTask({
      title: "Ship Day 1",
      description: "Finish all deliverables",
      status: "in_progress",
      priority: "high",
    });

    expect(errors).toEqual([]);
  });
});