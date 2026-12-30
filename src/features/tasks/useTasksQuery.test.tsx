import { describe, it, expect } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import type { ReactNode } from "react";
import { useTasksQuery } from "./useTasksQuery";
import { resetMockTasks } from "../../mocks/handlers";
import { server } from "../../mocks/server";

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("useTasksQuery", () => {
  it("returns all seed tasks with no filters", async () => {
    resetMockTasks();
    const { result } = renderHook(() => useTasksQuery({}), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(3);
  });

  it("filters by status", async () => {
    resetMockTasks();
    const { result } = renderHook(() => useTasksQuery({ status: "done" }), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(1);
    expect(result.current.data?.[0].title).toBe("Read docs");
  });

  it("filters by priority", async () => {
    resetMockTasks();
    const { result } = renderHook(() => useTasksQuery({ priority: "high" }), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(1);
    expect(result.current.data?.[0].title).toBe("Write tests");
  });

  it("filters by search text", async () => {
    resetMockTasks();
    const { result } = renderHook(() => useTasksQuery({ search: "ship" }), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(1);
    expect(result.current.data?.[0].title).toBe("Ship feature");
  });

  it("reports an error when the API returns 500", async () => {
    resetMockTasks();
    server.use(
      http.get("/api/tasks", () =>
        HttpResponse.json({ message: "Simulated server failure" }, { status: 500 })
      )
    );

    const { result } = renderHook(() => useTasksQuery({}), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toContain("Simulated server failure");
  });

  it("reports an error on a malformed payload", async () => {
    resetMockTasks();
    server.use(
      http.get("/api/tasks", () =>
        HttpResponse.json({ not: "an array" }, { status: 200 })
      )
    );

    const { result } = renderHook(() => useTasksQuery({}), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("drops duplicate IDs from the response", async () => {
    resetMockTasks();
    server.use(
      http.get("/api/tasks", () =>
        HttpResponse.json([
          {
            id: "dup-1",
            title: "First",
            description: "",
            status: "todo",
            priority: "high",
            createdAt: "2026-01-01T00:00:00.000Z",
          },
          {
            id: "dup-1",
            title: "Duplicate",
            description: "",
            status: "done",
            priority: "low",
            createdAt: "2026-01-02T00:00:00.000Z",
          },
          {
            id: "dup-2",
            title: "Other",
            description: "",
            status: "todo",
            priority: "medium",
            createdAt: "2026-01-03T00:00:00.000Z",
          },
        ])
      )
    );

    const { result } = renderHook(() => useTasksQuery({}), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(2);
    expect(result.current.data?.[0].title).toBe("First");
    expect(result.current.data?.[1].title).toBe("Other");
  });
});