import { useState, useMemo } from "react";
import type { Task, TaskStatus, Priority } from "../model/model";
import { useDebouncedValue } from "../../../shared/lib/useDebouncedValue";

export type SortBy = "priority" | "createdAt";

const PRIORITY_RANK: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function useTaskFilters(tasks: Task[]) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TaskStatus | "all">("all");
  const [priority, setPriority] = useState<Priority | "all">("all");
  const [sortBy, setSortBy] = useState<SortBy>("createdAt");

  const debouncedSearch = useDebouncedValue(search, 250);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    let next = tasks.filter((t) => {
      if (q && !t.title.toLowerCase().includes(q)) return false;
      if (status !== "all" && t.status !== status) return false;
      if (priority !== "all" && t.priority !== priority) return false;
      return true;
    });

    next = [...next].sort((a, b) => {
      if (sortBy === "priority") {
        return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      }
      return a.createdAt.localeCompare(b.createdAt);
    });

    return next;
  }, [tasks, debouncedSearch, status, priority, sortBy]);

  const counts = useMemo(() => {
    return {
      todo: tasks.filter((t) => t.status === "todo").length,
      in_progress: tasks.filter((t) => t.status === "in_progress").length,
      done: tasks.filter((t) => t.status === "done").length,
      total: tasks.length,
    };
  }, [tasks]);

  return {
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
  };
}