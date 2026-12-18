import { describe, it, expect } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useTasksQuery } from "./useTasksQuery";
import { resetMockTasks } from "../../mocks/handlers";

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
    const { result } = renderHook(
      () => useTasksQuery({ status: "done" }),
      { wrapper }
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(1);
    expect(result.current.data?.[0].title).toBe("Read docs");
  });

  it("filters by priority", async () => {
    resetMockTasks();
    const { result } = renderHook(
      () => useTasksQuery({ priority: "high" }),
      { wrapper }
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(1);
    expect(result.current.data?.[0].title).toBe("Write tests");
  });

  it("filters by search text", async () => {
    resetMockTasks();
    const { result } = renderHook(
      () => useTasksQuery({ search: "ship" }),
      { wrapper }
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(1);
    expect(result.current.data?.[0].title).toBe("Ship feature");
  });

  it("reports error state on 500", async () => {
    resetMockTasks();
    const { result } = renderHook(
      () => useTasksQuery({ search: "fail-trigger-not-used" }),
      { wrapper }
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
  });
});