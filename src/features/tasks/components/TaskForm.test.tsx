import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskForm } from "./TaskForm";

describe("TaskForm", () => {
  it("shows a validation error for a short title on submit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<TaskForm onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText("Task title"), "ab");
    await user.click(screen.getByRole("button", { name: "Add task" }));

    expect(screen.getByText("Title must be at least 3 characters")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("shows a validation error when the title field loses focus", async () => {
    const user = userEvent.setup();
    render(<TaskForm onSubmit={vi.fn()} />);

    const title = screen.getByLabelText("Task title");
    await user.type(title, "ab");
    await user.tab();

    expect(screen.getByText("Title must be at least 3 characters")).toBeInTheDocument();
  });

  it("submits the values the user entered", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<TaskForm onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText("Task title"), "Write tests");
    await user.type(screen.getByLabelText("Description"), "Cover the form");
    await user.selectOptions(screen.getByLabelText("Priority"), "high");
    await user.click(screen.getByRole("button", { name: "Add task" }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenLastCalledWith(
      expect.objectContaining({
        title: "Write tests",
        description: "Cover the form",
        priority: "high",
      })
    );
  });

  it("resets the form after a successful submit", async () => {
    const user = userEvent.setup();
    render(<TaskForm onSubmit={vi.fn()} />);

    const title = screen.getByLabelText("Task title") as HTMLInputElement;
    await user.type(title, "Write tests");
    await user.click(screen.getByRole("button", { name: "Add task" }));

    expect(title.value).toBe("");
  });

  it("supports edit mode with initial values and a custom submit label", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <TaskForm
        initialValues={{
          title: "Existing task",
          description: "Old",
          status: "in_progress",
          priority: "low",
        }}
        onSubmit={onSubmit}
        submitLabel="Save changes"
      />
    );

    const title = screen.getByLabelText("Task title") as HTMLInputElement;
    expect(title.value).toBe("Existing task");

    await user.clear(title);
    await user.type(title, "Renamed task");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(onSubmit).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: "Renamed task" })
    );
  });

  it("calls onCancel when the cancel button is clicked", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(<TaskForm onSubmit={vi.fn()} onCancel={onCancel} />);

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalled();
  });

  it("includes an optional due date in the submitted value", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<TaskForm onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText("Task title"), "Write tests");
    await user.type(screen.getByLabelText("Due date"), "2026-12-31");
    await user.click(screen.getByRole("button", { name: "Add task" }));

    expect(onSubmit).toHaveBeenLastCalledWith(
      expect.objectContaining({ dueDate: "2026-12-31" })
    );
  });
});