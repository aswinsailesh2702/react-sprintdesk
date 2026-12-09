import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useTaskFilters } from "./useTaskFilters";
import type { Task } from "../features/tasks/model";

const tasks: Task[] = [
  {
    id: "1",
    title: "Write tests",
    description: "",
    status: "todo",
    priority: "high",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "2",
    title: "Read docs",
    description: "",
    status: "done",
    priority: "low",
    createdAt: "2026-01-02T00:00:00.000Z",
  },
  {
    id: "3",
    title: "Ship feature",
    description: "",
    status: "in_progress",
    priority: "medium",
    createdAt: "2026-01-03T00:00:00.000Z",
  },
];

describe("useTaskFilters", () => {
  it("returns all tasks by default", () => {
    const { result } = renderHook(() => useTaskFilters(tasks));
    expect(result.current.filtered).toHaveLength(3);
  });

  it("filters by status", () => {
    const { result } = renderHook(() => useTaskFilters(tasks));
    act(() => result.current.setStatus("done"));
    expect(result.current.filtered).toHaveLength(1);
    expect(result.current.filtered[0].id).toBe("2");
  });

  it("filters by priority", () => {
    const { result } = renderHook(() => useTaskFilters(tasks));
    act(() => result.current.setPriority("high"));
    expect(result.current.filtered).toHaveLength(1);
    expect(result.current.filtered[0].id).toBe("1");
  });

  it("sorts by priority when requested", () => {
    const { result } = renderHook(() => useTaskFilters(tasks));
    act(() => result.current.setSortBy("priority"));
    expect(result.current.filtered.map((t) => t.priority)).toEqual([
      "high",
      "medium",
      "low",
    ]);
  });

  it("computes per-status counts", () => {
    const { result } = renderHook(() => useTaskFilters(tasks));
    expect(result.current.counts).toEqual({
      todo: 1,
      in_progress: 1,
      done: 1,
      total: 3,
    });
  });
});