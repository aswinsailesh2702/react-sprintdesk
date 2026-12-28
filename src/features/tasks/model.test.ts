import { describe, it, expect } from "vitest";
import {
  STATUS_LABELS,
  PRIORITY_LABELS,
  isTaskStatus,
  isPriority,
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
});