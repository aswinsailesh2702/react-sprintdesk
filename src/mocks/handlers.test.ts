import { describe, it, expect } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "./server";
import { resetMockTasks } from "./handlers";

describe("MSW task handlers", () => {
  it("returns the seed tasks on GET", async () => {
    resetMockTasks();
    const response = await fetch("/api/tasks");
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toHaveLength(3);
    expect(data[0].title).toBe("Write tests");
  });

  it("filters by status", async () => {
    resetMockTasks();
    const response = await fetch("/api/tasks?status=done");
    const data = await response.json();

    expect(data).toHaveLength(1);
    expect(data[0].title).toBe("Read docs");
  });

  it("filters by search", async () => {
    resetMockTasks();
    const response = await fetch("/api/tasks?search=ship");
    const data = await response.json();

    expect(data).toHaveLength(1);
    expect(data[0].title).toBe("Ship feature");
  });

  it("creates a task on POST", async () => {
    resetMockTasks();
    const response = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "New task",
        description: "",
        status: "todo",
        priority: "high",
      }),
    });
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.id).toMatch(/^task-/);
    expect(data.title).toBe("New task");
  });

  it("updates a task on PATCH", async () => {
    resetMockTasks();
    const response = await fetch("/api/tasks/seed-1", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "done" }),
    });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.status).toBe("done");
  });

  it("returns 404 for unknown task on PATCH", async () => {
    resetMockTasks();
    const response = await fetch("/api/tasks/does-not-exist", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "done" }),
    });

    expect(response.status).toBe(404);
  });

  it("deletes a task on DELETE", async () => {
    resetMockTasks();
    const response = await fetch("/api/tasks/seed-1", { method: "DELETE" });

    expect(response.status).toBe(204);
  });

  it("returns 500 when fail=500 is passed", async () => {
    resetMockTasks();
    const response = await fetch("/api/tasks?fail=500");

    expect(response.status).toBe(500);
  });

  it("allows a test to override a handler with server.use", async () => {
    resetMockTasks();
    server.use(
      http.get("/api/tasks", () => {
        return HttpResponse.json([{ id: "override", title: "Override" }]);
      })
    );

    const response = await fetch("/api/tasks");
    const data = await response.json();

    expect(data).toHaveLength(1);
    expect(data[0].title).toBe("Override");
  });
});