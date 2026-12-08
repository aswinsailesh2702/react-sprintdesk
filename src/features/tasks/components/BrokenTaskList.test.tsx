import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrokenTaskList } from "./BrokenTaskList";

const seedTasks = [
  { id: "1", title: "Write tests", done: false, priority: "high" as const },
  { id: "2", title: "Read React docs", done: true, priority: "medium" as const },
];

describe("BrokenTaskList — addTask", () => {
  it("adds a new task without mutating the original array", async () => {
    const user = userEvent.setup();
    const initialCopy = JSON.parse(JSON.stringify(seedTasks));

    render(<BrokenTaskList initialTasks={seedTasks} />);

    await user.type(screen.getByLabelText("New task"), "Brand new task");
    await user.click(screen.getByRole("button", { name: "Add" }));

    const list = screen.getByRole("list");
    expect(within(list).getByText("Brand new task")).toBeInTheDocument();
    expect(seedTasks).toEqual(initialCopy);
  });
});

describe("BrokenTaskList — completed count", () => {
  it("does not inflate the count when un-completing a task", async () => {
    const user = userEvent.setup();
    render(<BrokenTaskList initialTasks={seedTasks} />);

    const checkbox = screen.getByLabelText("Complete Read React docs");

    expect(screen.getByText("1 of 2 completed")).toBeInTheDocument();
    await user.click(checkbox);
    expect(screen.getByText("0 of 2 completed")).toBeInTheDocument();
    await user.click(checkbox);
    expect(screen.getByText("1 of 2 completed")).toBeInTheDocument();
  });
});

describe("BrokenTaskList — sortByPriority", () => {
  it("does not mutate the initialTasks prop", async () => {
    const user = userEvent.setup();
    const original = JSON.parse(JSON.stringify(seedTasks));

    render(<BrokenTaskList initialTasks={seedTasks} />);
    await user.click(screen.getByRole("button", { name: "Sort by priority" }));

    expect(seedTasks).toEqual(original);
  });

  it("keeps newly added tasks after sorting", async () => {
    const user = userEvent.setup();
    render(<BrokenTaskList initialTasks={seedTasks} />);

    await user.type(screen.getByLabelText("New task"), "ZZZ task");
    await user.click(screen.getByRole("button", { name: "Add" }));
    await user.click(screen.getByRole("button", { name: "Sort by priority" }));

    expect(screen.getByText("ZZZ task")).toBeInTheDocument();
  });
});

describe("BrokenTaskList — show completed filter", () => {
  it("shows newly added tasks while the filter is off", async () => {
    const user = userEvent.setup();
    render(<BrokenTaskList initialTasks={seedTasks} />);

    await user.click(screen.getByLabelText("Show completed"));
    await user.type(screen.getByLabelText("New task"), "ZZZ task");
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(screen.getByText("ZZZ task")).toBeInTheDocument();
    expect(screen.queryByText("Read React docs")).not.toBeInTheDocument();
  });
});

describe("BrokenTaskList — stable keys", () => {
  it("keeps notes attached to their task when a preceding row is deleted", async () => {
    const user = userEvent.setup();
    render(<BrokenTaskList initialTasks={seedTasks} />);

    await user.type(screen.getByLabelText("Notes for Read React docs"), "hello");

    const writeTestsRow = screen.getByText("Write tests").closest("li");
    if (!writeTestsRow) throw new Error("Write tests row not found");

    const writeTestsDelete = within(writeTestsRow).getByRole("button", {
      name: "Delete",
    });
    await user.click(writeTestsDelete);

    const stillAttached = screen.getByLabelText(
      "Notes for Read React docs"
    ) as HTMLInputElement;
    expect(stillAttached.value).toBe("hello");
  });
});