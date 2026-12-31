import { http, HttpResponse } from "msw";
import type { Task, TaskStatus, Priority } from "../../model/model";

interface StoredTask {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  createdAt: string;
}

let nextId = 100;

const SEED_TASKS: StoredTask[] = [
  {
    id: "seed-1",
    title: "Write tests",
    description: "Cover the reducer",
    status: "todo",
    priority: "high",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "seed-2",
    title: "Read docs",
    description: "",
    status: "done",
    priority: "low",
    createdAt: "2026-01-02T00:00:00.000Z",
  },
  {
    id: "seed-3",
    title: "Ship feature",
    description: "",
    status: "in_progress",
    priority: "medium",
    createdAt: "2026-01-03T00:00:00.000Z",
  },
];

let tasks: StoredTask[] = [...SEED_TASKS];

function failIfRequested(request: Request) {
  const url = new URL(request.url);
  if (url.searchParams.get("fail") === "500") {
    return HttpResponse.json(
      { message: "Simulated server failure" },
      { status: 500 }
    );
  }
  return null;
}

export const handlers = [
  http.get("/api/tasks", ({ request }) => {
    const fail = failIfRequested(request);
    if (fail) return fail;

    const url = new URL(request.url);

    const seedParam = url.searchParams.get("seed");
    if (seedParam) {
      const count = Math.min(parseInt(seedParam, 10) || 0, 1000);
      const generated = Array.from({ length: count }, (_, i) => ({
        id: `seed-${i}`,
        title: `Task ${i + 1}`,
        description: `Generated task number ${i + 1}`,
        status: (["todo", "in_progress", "done"] as const)[i % 3],
        priority: (["low", "medium", "high"] as const)[i % 3],
        createdAt: new Date(2026, 0, 1 + (i % 28)).toISOString(),
      }));
      return HttpResponse.json(generated);
    }

    const statusFilter = url.searchParams.get("status");
    const priorityFilter = url.searchParams.get("priority");
    const search = url.searchParams.get("search")?.toLowerCase() ?? "";

    let result = [...tasks];
    if (statusFilter && statusFilter !== "all") {
      result = result.filter((t) => t.status === statusFilter);
    }
    if (priorityFilter && priorityFilter !== "all") {
      result = result.filter((t) => t.priority === priorityFilter);
    }
    if (search) {
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(search) ||
          t.description.toLowerCase().includes(search)
      );
    }

    return HttpResponse.json(result);
  }),

  http.post("/api/tasks", async ({ request }) => {
    const fail = failIfRequested(request);
    if (fail) return fail;

    const body = (await request.json()) as Omit<Task, "id" | "createdAt">;

    const fieldErrors: Record<string, string> = {};
    if (!body.title || body.title.trim().length < 3) {
      fieldErrors.title = "Title must be at least 3 characters";
    }
    if (body.title && body.title.trim().length > 100) {
      fieldErrors.title = "Title must be 100 characters or fewer";
    }
    if (Object.keys(fieldErrors).length > 0) {
      return HttpResponse.json(
        { message: "Validation failed", errors: fieldErrors },
        { status: 400 }
      );
    }

    const task: StoredTask = {
      ...body,
      id: `task-${nextId++}`,
      createdAt: new Date().toISOString(),
    };
    tasks = [...tasks, task];
    return HttpResponse.json(task, { status: 201 });
  }),

  http.patch("/api/tasks/:id", async ({ request, params }) => {
    const fail = failIfRequested(request);
    if (fail) return fail;

    const id = params.id as string;
    const existing = tasks.find((t) => t.id === id);
    if (!existing) {
      return HttpResponse.json({ message: "Task not found" }, { status: 404 });
    }

    const updates = (await request.json()) as Partial<Task>;
    const updated: StoredTask = { ...existing, ...updates };
    tasks = tasks.map((t) => (t.id === id ? updated : t));
    return HttpResponse.json(updated);
  }),

  http.delete("/api/tasks/:id", ({ request, params }) => {
    const fail = failIfRequested(request);
    if (fail) return fail;

    const id = params.id as string;
    const exists = tasks.some((t) => t.id === id);
    if (!exists) {
      return HttpResponse.json({ message: "Task not found" }, { status: 404 });
    }

    tasks = tasks.filter((t) => t.id !== id);
    return new HttpResponse(null, { status: 204 });
  }),
];

export function resetMockTasks() {
  nextId = 100;
  tasks = [...SEED_TASKS];
}