import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConnectionStatus, FocusTimer, TaskQuickFind } from "./effect-exercises";

describe("ConnectionStatus", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("removes online and offline listeners on unmount", () => {
    const addSpy = vi.spyOn(window, "addEventListener");
    const removeSpy = vi.spyOn(window, "removeEventListener");

    const { unmount } = render(<ConnectionStatus />);
    unmount();

    const added = addSpy.mock.calls.filter(
      ([type]) => type === "online" || type === "offline"
    ).length;
    const removed = removeSpy.mock.calls.filter(
      ([type]) => type === "online" || type === "offline"
    ).length;

    expect(added).toBe(2);
    expect(removed).toBe(2);
  });
});

describe("FocusTimer", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("increments the counter every second", () => {
    vi.useFakeTimers();
    render(<FocusTimer />);

    expect(screen.getByText("0s focused")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText("1s focused")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText("2s focused")).toBeInTheDocument();
  });
});

describe("TaskQuickFind", () => {
  afterEach(cleanup);

  const tasks = [
    { id: "1", title: "Write tests", status: "todo" as const },
    { id: "2", title: "Read React docs", status: "done" as const },
    { id: "3", title: "Ship feature", status: "in_progress" as const },
  ];

  it("filters tasks by case-insensitive title match", async () => {
    const user = userEvent.setup();
    render(<TaskQuickFind tasks={tasks} />);

    expect(screen.getByText("3 matching")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Find a task"), "react");
    expect(screen.getByText("1 matching")).toBeInTheDocument();
    expect(screen.getByText("Read React docs")).toBeInTheDocument();
  });
});