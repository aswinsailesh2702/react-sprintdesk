import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitForElementToBeRemoved } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TasksProvider } from "../TasksProvider";
import { TaskList } from "./TaskList";
import type { Task } from "../model";

const seed: Task[] = [
  {
    id: "1",
    title: "Write tests",
    description: "Cover reducer",
    status: "todo",
    priority: "high",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "2",
    title: "Read docs",
    description: "",
    status: "done",
    priority: "low",
    createdAt: "2026-01-02T00:00:00.000Z",
  },
];

function renderWithProvider() {
  return render(
    <TasksProvider initialTasks={seed}>
      <TaskList />
    </TasksProvider>
  );
}

describe("TaskList", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders tasks and per-status counts", () => {
    renderWithProvider();
    expect(screen.getByText("Write tests")).toBeInTheDocument();
    expect(screen.getByText("Read docs")).toBeInTheDocument();
    expect(screen.getByText(/1 to do/)).toBeInTheDocument();
    expect(screen.getByText(/1 done/)).toBeInTheDocument();
  });

  it("filters by search text", async () => {
    const user = userEvent.setup();
    renderWithProvider();
    await user.type(screen.getByLabelText("Search"), "write");
    await waitForElementToBeRemoved(() => screen.queryByText("Read docs"));
    expect(screen.getByText("Write tests")).toBeInTheDocument();
  });

  it("filters by status", async () => {
    const user = userEvent.setup();
    renderWithProvider();
    await user.selectOptions(screen.getByLabelText("Status"), "done");
    expect(screen.getByText("Read docs")).toBeInTheDocument();
    expect(screen.queryByText("Write tests")).not.toBeInTheDocument();
  });

  it("filters by priority", async () => {
    const user = userEvent.setup();
    renderWithProvider();
    await user.selectOptions(screen.getByLabelText("Priority"), "high");
    expect(screen.getByText("Write tests")).toBeInTheDocument();
    expect(screen.queryByText("Read docs")).not.toBeInTheDocument();
  });

  it("shows an empty state when nothing matches", async () => {
    const user = userEvent.setup();
    renderWithProvider();
    await user.type(screen.getByLabelText("Search"), "zzz");
    expect(await screen.findByText("No tasks match your filters.")).toBeInTheDocument();
  });

  it("adds a task through the form", async () => {
    const user = userEvent.setup();
    renderWithProvider();
    await user.click(screen.getByRole("button", { name: "New task" }));
    await user.type(screen.getByLabelText("Title"), "Ship feature");
    await user.click(screen.getByRole("button", { name: "Add task" }));
    expect(screen.getByText("Ship feature")).toBeInTheDocument();
  });

  it("deletes a task", async () => {
    const user = userEvent.setup();
    renderWithProvider();
    const deleteButtons = screen.getAllByRole("button", { name: "Delete" });
    await user.click(deleteButtons[0]);
    expect(screen.queryByText("Write tests")).not.toBeInTheDocument();
  });

  it("moves a task to a new status", async () => {
    const user = userEvent.setup();
    renderWithProvider();
    await user.selectOptions(screen.getByLabelText("Move Write tests"), "done");
    expect(screen.getByText(/2 done/)).toBeInTheDocument();
  });
});