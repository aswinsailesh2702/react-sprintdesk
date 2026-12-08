import { describe, it, expect } from "vitest";

import {
  getEmployeeName,
  updateEmployee,
  sumSalaries,
  getDepartment,
  getSalary,
  createIdGenerator,
  getEmployee,
} from "./javascript-practice";

describe("JavaScript practice", () => {
  const employee = {
    id: 1,
    name: "Asha",
    department: "Engineering",
    salary: 50000,
  };

  it("gets a name using destructuring", () => {
    expect(getEmployeeName(employee)).toBe("Asha");
  });

  it("updates an employee immutably", () => {
    const updated = updateEmployee(employee, { name: "Ravi" });
    expect(updated.name).toBe("Ravi");
    expect(employee.name).toBe("Asha");
  });

  it("adds values using rest parameters", () => {
    expect(sumSalaries(100, 200, 300)).toBe(600);
  });

  it("handles missing departments", () => {
    expect(
      getDepartment({ id: 2, name: "Ravi", salary: null })
    ).toBe("UNASSIGNED");
  });

  it("uses nullish coalescing for salary", () => {
    expect(
      getSalary({ id: 2, name: "Ravi", salary: null })
    ).toBe(0);
  });

  it("generates sequential IDs using a closure", () => {
    const nextId = createIdGenerator(10);
    expect(nextId()).toBe(10);
    expect(nextId()).toBe(11);
    expect(nextId()).toBe(12);
  });

  it("returns an employee asynchronously", async () => {
    await expect(getEmployee(5)).resolves.toMatchObject({
      id: 5,
      name: "Asha",
    });
  });
});