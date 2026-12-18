import { useQuery } from "@tanstack/react-query";
import { http } from "../../shared/api/http";
import type { Task, TaskStatus, Priority } from "./model";

export interface TaskFilters {
  status?: TaskStatus | "all";
  priority?: Priority | "all";
  search?: string;
}

function buildQueryString(filters: TaskFilters): string {
  const params = new URLSearchParams();
  if (filters.status && filters.status !== "all") {
    params.set("status", filters.status);
  }
  if (filters.priority && filters.priority !== "all") {
    params.set("priority", filters.priority);
  }
  if (filters.search?.trim()) {
    params.set("search", filters.search.trim());
  }
  const query = params.toString();
  return query ? `?${query}` : "";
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
    queryFn: ({ signal }) => http.get<Task[]>(`/api/tasks${buildQueryString(filters)}`, signal),
  });
}