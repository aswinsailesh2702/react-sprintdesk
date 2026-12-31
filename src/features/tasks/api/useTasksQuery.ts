import { useQuery } from "@tanstack/react-query";
import { http } from "../../../shared/lib/http";
import { taskListSchema } from "./schemas";
import type { Task, TaskStatus, Priority } from "../model/model";

export interface TaskFilters {
  status?: TaskStatus | "all";
  priority?: Priority | "all";
  search?: string;
}

function buildQueryString(filters: TaskFilters): string {
  const params = new URLSearchParams();
  if (filters.status && filters.status !== "all") params.set("status", filters.status);
  if (filters.priority && filters.priority !== "all") params.set("priority", filters.priority);
  if (filters.search?.trim()) params.set("search", filters.search.trim());
  const query = params.toString();
  return query ? `?${query}` : "";
}

function deduplicateById(tasks: Task[]): Task[] {
  const seen = new Set<string>();
  const result: Task[] = [];
  for (const task of tasks) {
    if (!seen.has(task.id)) {
      seen.add(task.id);
      result.push(task);
    }
  }
  return result;
}

export function tasksQueryKey(filters: TaskFilters) {
  return [
    "tasks",
    filters.status ?? "all",
    filters.priority ?? "all",
    filters.search?.trim() ?? "",
  ] as const;
}

export function useTasksQuery(filters: TaskFilters) {
  return useQuery({
    queryKey: tasksQueryKey(filters),
    queryFn: async ({ signal }) => {
      const urlSeed = new URLSearchParams(window.location.search).get("seed");
      const qs = buildQueryString(filters);
      const seedQs = urlSeed ? `${qs ? "&" : "?"}seed=${urlSeed}` : "";
      const raw = await http.get<unknown>(`/api/tasks${qs}${seedQs}`, signal);
      const parsed = taskListSchema.parse(raw);
      return deduplicateById(parsed);
    },
  });
}