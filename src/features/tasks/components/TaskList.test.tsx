import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TaskList } from "./TaskList";
import { resetMockTasks } from "../../../mocks/handlers";
import { server } from "../../../mocks/server";
import { http, HttpResponse } from "msw";

function renderWithQuery() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <TaskList />
    </QueryClientProvider>
  );
}

describe("TaskList (API-backed)", () => {
  beforeEach(() => {
    resetMockTasks();
    window.history.replaceState(null, "", "/");
  });

  it("renders the task list once loaded", async () => {
    renderWithQuery();

    expect(await screen.findByText("Write tests")).toBeInTheDocument();
    expect(screen.getByText("Read docs")).toBeInTheDocument();
    expect(screen.getByText("Ship feature")).toBeInTheDocument();
  });

  it("shows an empty state when filters match nothing", async () => {
    const user = userEvent.setup();
    renderWithQuery();
    await screen.findByText("Write tests");

    await user.type(screen.getByLabelText("Search"), "zzzz");
    await waitFor(() =>
      expect(screen.getByText("No tasks match your filters.")).toBeInTheDocument()
    );
  });

  it("filters by status via URL param", async () => {
    const user = userEvent.setup();
    renderWithQuery();
    await screen.findByText("Write tests");

    await user.selectOptions(screen.getByLabelText("Status"), "done");
    await waitFor(() =>
      expect(screen.queryByText("Write tests")).not.toBeInTheDocument()
    );
    expect(screen.getByText("Read docs")).toBeInTheDocument();
  });

  it("updates the URL when filters change", async () => {
    const user = userEvent.setup();
    renderWithQuery();
    await screen.findByText("Write tests");

    await user.selectOptions(screen.getByLabelText("Status"), "done");
    await waitFor(() => {
      expect(window.location.search).toContain("status=done");
    });
  });

  it("creates a task through the form", async () => {
    const user = userEvent.setup();
    renderWithQuery();
    await screen.findByText("Write tests");

    await user.click(screen.getByRole("button", { name: "New task" }));
    await user.type(screen.getByLabelText("Title"), "Brand new task");
    await user.click(screen.getByRole("button", { name: "Add task" }));

    expect(await screen.findByText("Brand new task")).toBeInTheDocument();
  });

  it("completes a task via the Complete button", async () => {
    const user = userEvent.setup();
    renderWithQuery();
    await screen.findByText("Write tests");

    const completeButtons = screen.getAllByRole("button", { name: "Complete" });
    await user.click(completeButtons[0]);

    await waitFor(() => {
      expect(screen.getAllByRole("button", { name: "Reopen" }).length).toBeGreaterThan(0);
    });
  });

  it("deletes a task", async () => {
    const user = userEvent.setup();
    renderWithQuery();
    await screen.findByText("Write tests");

    const deleteButtons = screen.getAllByRole("button", { name: "Delete" });
    await user.click(deleteButtons[0]);

    await waitFor(() =>
      expect(screen.queryByText("Write tests")).not.toBeInTheDocument()
    );
  });

  it("shows an error and retry button on 500", async () => {
    server.use(
      http.get("/api/tasks", () =>
        HttpResponse.json({ message: "Simulated failure" }, { status: 500 })
      )
    );

    renderWithQuery();

    expect(await screen.findByText(/Failed to load tasks/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("rolls back optimistic update on mutation failure", async () => {
    const user = userEvent.setup();
    renderWithQuery();
    await screen.findByText("Write tests");

    server.use(
      http.patch("/api/tasks/:id", () =>
        HttpResponse.json({ message: "Server error" }, { status: 500 })
      )
    );

    const completeButtons = screen.getAllByRole("button", { name: "Complete" });
    await user.click(completeButtons[0]);

    await waitFor(
      () => {
        expect(screen.getAllByRole("button", { name: "Complete" }).length).toBeGreaterThan(0);
      },
      { timeout: 3000 }
    );
  });

  it("shows server field errors on 400", async () => {
    const user = userEvent.setup();

    server.use(
      http.post("/api/tasks", () =>
        HttpResponse.json(
          {
            message: "Validation failed",
            errors: { title: "Title rejected by server" },
          },
          { status: 400 }
        )
      )
    );

    renderWithQuery();
    await screen.findByText("Write tests");

    await user.click(screen.getByRole("button", { name: "New task" }));
    await user.type(screen.getByLabelText("Title"), "Valid title");
    await user.click(screen.getByRole("button", { name: "Add task" }));

    expect(await screen.findByText("Title rejected by server")).toBeInTheDocument();
  });
});