import { describe, it, expect, vi, afterEach } from "vitest";

import {
  groupBy,
  updateById,
  deepPick,
  debounce,
  uniqueBy,
  sortBy,
  chunk,
  pick,
  omit,
  countBy,
  partition,
  flatten,
} from "./exercises";

describe("groupBy", () => {
  it("groups items using a property", () => {
    const employees = [
      { name: "Asha", department: "Engineering" },
      { name: "Ravi", department: "Design" },
      { name: "John", department: "Engineering" },
    ];

    expect(groupBy(employees, (e) => e.department)).toEqual({
      Engineering: [
        { name: "Asha", department: "Engineering" },
        { name: "John", department: "Engineering" },
      ],
      Design: [{ name: "Ravi", department: "Design" }],
    });
  });
});

describe("updateById", () => {
  it("updates an item without mutating the original", () => {
    const tasks = [
      { id: 1, title: "Learn React", done: false },
      { id: 2, title: "Learn TypeScript", done: false },
    ];

    const result = updateById(tasks, 1, { done: true });

    expect(result[0].done).toBe(true);
    expect(tasks[0].done).toBe(false);
  });
});

describe("deepPick", () => {
  it("picks nested properties", () => {
    const user = {
      name: "Asha",
      address: {
        city: "Chennai",
        country: "India",
      },
    };

    expect(deepPick(user, ["name", "address.city"])).toEqual({
      name: "Asha",
      address: { city: "Chennai" },
    });
  });
});

describe("debounce", () => {
  afterEach(() => vi.useRealTimers());

  it("waits until calls stop before executing", () => {
    vi.useFakeTimers();

    const callback = vi.fn();
    const delayed = debounce(callback, 300);

    delayed();
    delayed();
    delayed();

    expect(callback).not.toHaveBeenCalled();

    vi.advanceTimersByTime(300);

    expect(callback).toHaveBeenCalledTimes(1);
  });
});

describe("uniqueBy", () => {
  it("keeps only the first occurrence of each key", () => {
    const users = [
      { id: 1, name: "Asha" },
      { id: 2, name: "Ravi" },
      { id: 1, name: "Asha" },
    ];

    expect(uniqueBy(users, (user) => user.id)).toHaveLength(2);
  });
});

describe("sortBy", () => {
  it("sorts without modifying the input", () => {
    const numbers = [5, 2, 8, 1];

    expect(sortBy(numbers, (n) => n)).toEqual([1, 2, 5, 8]);
    expect(numbers).toEqual([5, 2, 8, 1]);
  });
});

describe("chunk", () => {
  it("splits an array into groups", () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([
      [1, 2],
      [3, 4],
      [5],
    ]);
  });

  it("rejects invalid sizes", () => {
    expect(() => chunk([1, 2], 0)).toThrow();
  });
});

describe("pick", () => {
  it("returns only requested properties", () => {
    const user = { name: "Asha", age: 25, city: "Chennai" };

    expect(pick(user, ["name", "city"])).toEqual({
      name: "Asha",
      city: "Chennai",
    });
  });
});

describe("omit", () => {
  it("removes requested properties", () => {
    const user = { name: "Asha", age: 25, password: "secret" };

    expect(omit(user, ["password"])).toEqual({
      name: "Asha",
      age: 25,
    });
  });
});

describe("countBy", () => {
  it("counts items by property", () => {
    const employees = [
      { department: "Engineering" },
      { department: "Design" },
      { department: "Engineering" },
    ];

    expect(countBy(employees, (e) => e.department)).toEqual({
      Engineering: 2,
      Design: 1,
    });
  });
});

describe("partition", () => {
  it("separates matching and remaining items", () => {
    const [even, odd] = partition(
      [1, 2, 3, 4, 5, 6],
      (n) => n % 2 === 0
    );

    expect(even).toEqual([2, 4, 6]);
    expect(odd).toEqual([1, 3, 5]);
  });
});

describe("flatten", () => {
  it("flattens nested arrays", () => {
    expect(flatten([1, [2, [3, 4]], 5])).toEqual([
      1, 2, 3, 4, 5,
    ]);
  });
});
