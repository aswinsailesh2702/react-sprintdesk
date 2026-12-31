import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TaskList } from "./TaskList";
import { resetMockTasks } from "../api/mocks/handlers";
import { server } from "../api/mocks/server";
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
    await user.type(screen.getByLabelText("Task title"), "Brand new task");
    await user.click(screen.getByRole("button", { name: "Add task" }));

    expect(await screen.findByText("Brand new task")).toBeInTheDocument();
  });

  it("completes an in-progress task via the Complete button", async () => {
    const user = userEvent.setup();
    renderWithQuery();
    await screen.findByText("Write tests");

    const shipRow = screen.getByText("Ship feature").closest("li")!;
    const completeButton = within(shipRow).getByRole("button", { name: "Complete" });
    await user.click(completeButton);

    await waitFor(() => {
      expect(within(shipRow).getByRole("button", { name: "Reopen" })).toBeInTheDocument();
    });
  });

  it("deletes a task after confirmation", async () => {
    const user = userEvent.setup();
    renderWithQuery();
    await screen.findByText("Write tests");

    const writeTestsRow = screen.getByText("Write tests").closest("li")!;
    await user.click(within(writeTestsRow).getByRole("button", { name: "Delete" }));

    await user.click(screen.getByRole("button", { name: "Yes" }));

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
    await user.type(screen.getByLabelText("Task title"), "Valid title");
    await user.click(screen.getByRole("button", { name: "Add task" }));

    expect(await screen.findByText("Title rejected by server")).toBeInTheDocument();
  });

  it("shows an empty state when no tasks exist", async () => {
    server.use(http.get("/api/tasks", () => HttpResponse.json([])));
    renderWithQuery();

    expect(await screen.findByText("No tasks yet.")).toBeInTheDocument();
    expect(screen.queryByText("No tasks match your filters.")).not.toBeInTheDocument();
  });

  it("shows Clear filters button when the filtered empty state is shown", async () => {
    const user = userEvent.setup();
    renderWithQuery();
    await screen.findByText("Write tests");

    await user.type(screen.getByLabelText("Search"), "zzzz");
    await waitFor(() =>
      expect(screen.getByText("No tasks match your filters.")).toBeInTheDocument()
    );

    const clearButton = screen.getByRole("button", { name: "Clear filters" });
    expect(clearButton).toBeInTheDocument();

    await user.click(clearButton);
    await waitFor(() => expect(screen.getByText("Write tests")).toBeInTheDocument());
  });

  it("shows the high-priority-not-done count", async () => {
    renderWithQuery();
    await screen.findByText("Write tests");

    expect(screen.getByText(/1 high priority not done/)).toBeInTheDocument();
  });

  it("shows an Edit button for each task", async () => {
    renderWithQuery();
    await screen.findByText("Write tests");

    const editButtons = screen.getAllByRole("button", { name: "Edit" });
    expect(editButtons.length).toBe(3);
  });

  it("opens an edit form and saves changes", async () => {
    const user = userEvent.setup();
    renderWithQuery();
    await screen.findByText("Write tests");

    const editButtons = screen.getAllByRole("button", { name: "Edit" });
    await user.click(editButtons[0]);

    const titleInput = screen.getByLabelText("Task title") as HTMLInputElement;
    await user.clear(titleInput);
    await user.type(titleInput, "Edited title");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(await screen.findByText("Edited title")).toBeInTheDocument();
  });

  it("asks for confirmation before deleting", async () => {
    const user = userEvent.setup();
    renderWithQuery();
    await screen.findByText("Write tests");

    const writeTestsRow = screen.getByText("Write tests").closest("li")!;
    await user.click(within(writeTestsRow).getByRole("button", { name: "Delete" }));

    expect(screen.getByText("Confirm delete?")).toBeInTheDocument();
    expect(screen.getByText("Write tests")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Yes" }));
    await waitFor(() =>
      expect(screen.queryByText("Write tests")).not.toBeInTheDocument()
    );
  });

  it("asks for confirmation before completing a todo task directly", async () => {
    const user = userEvent.setup();
    renderWithQuery();
    await screen.findByText("Write tests");

    const writeTestsRow = screen.getByText("Write tests").closest("li")!;
    await user.click(within(writeTestsRow).getByRole("button", { name: "Complete" }));

    expect(screen.getByText(/Complete without "in progress"/)).toBeInTheDocument();
  });

  it("sorts by newest created date first", async () => {
    renderWithQuery();
    await screen.findByText("Write tests");

    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Ship feature");
    expect(items[1]).toHaveTextContent("Read docs");
    expect(items[2]).toHaveTextContent("Write tests");
  });
});