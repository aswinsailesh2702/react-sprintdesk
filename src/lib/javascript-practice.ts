export interface Employee {
    id: number;
    name: string;
    department?: string;
    salary: number | null;
  }
  
  export function getEmployeeName(employee: Employee): string {
    const { name } = employee;
    return name;
  }
  
  export function updateEmployee(
    employee: Employee,
    updates: Partial<Employee>
  ): Employee {
    return { ...employee, ...updates };
  }
  
  export function sumSalaries(...salaries: number[]): number {
    return salaries.reduce((total, salary) => total + salary, 0);
  }
  
  export function getDepartment(employee: Employee): string {
    return employee.department?.toUpperCase() ?? "UNASSIGNED";
  }
  
  export function getSalary(employee: Employee): number {
    return employee.salary ?? 0;
  }
  
  export function createIdGenerator(start = 1) {
    let currentId = start;
    return () => currentId++;
  }
  
  export async function getEmployee(id: number): Promise<Employee> {
    const response = await Promise.resolve({
      id,
      name: "Asha",
      department: "Engineering",
      salary: 50000,
    });
  
    return response;
}