import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { axe } from "vitest-axe";
import { TaskList } from "./components/TaskList";
import { TaskForm } from "./TaskForm";
import { resetMockTasks } from "../../mocks/handlers";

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

describe("accessibility", () => {
  beforeEach(() => {
    resetMockTasks();
    window.history.replaceState(null, "", "/");
  });

  it("TaskList has no axe violations", async () => {
    const { container } = renderWithQuery();
    await screen.findByText("Write tests");

    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });

  it("TaskForm has no axe violations", async () => {
    const { container } = render(<TaskForm onSubmit={() => {}} />);

    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });

  it("TaskForm with a validation error has no axe violations", async () => {
    const user = userEvent.setup();
    const { container } = render(<TaskForm onSubmit={() => {}} />);

    await user.type(screen.getByLabelText("Title"), "ab");
    await user.tab();

    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });
});