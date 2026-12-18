import { describe, it, expect, vi, afterEach } from "vitest";
import { http, ApiError } from "./http";

describe("http client", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns parsed JSON for a 200 response", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ id: 1, title: "Test" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    const result = await http.get<{ id: number; title: string }>("/api/test");
    expect(result).toEqual({ id: 1, title: "Test" });
  });

  it("throws ApiError with status and message on 4xx", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ message: "Task not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      })
    );

    await expect(http.get("/api/tasks/999")).rejects.toMatchObject({
      name: "ApiError",
      status: 404,
      message: "Task not found",
    });
  });

  it("throws ApiError with statusText when error body is not JSON", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("Internal Server Error", { status: 500 })
    );

    await expect(http.get("/api/tasks")).rejects.toBeInstanceOf(ApiError);
  });

  it("returns undefined for a 204 response", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 204 })
    );

    const result = await http.delete<void>("/api/tasks/1");
    expect(result).toBeUndefined();
  });

  it("passes the abort signal through", async () => {
    const controller = new AbortController();
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify([]), { status: 200 })
    );

    await http.get("/api/tasks", controller.signal);

    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/tasks",
      expect.objectContaining({ method: "GET", signal: controller.signal })
    );
  });
});