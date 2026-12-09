import type { Task, TaskStatus, NewTaskInput } from "./model";

export type TaskAction =
  | { type: "add"; payload: { id: string; input: NewTaskInput } }
  | { type: "update"; payload: { id: string; updates: Partial<NewTaskInput> } }
  | { type: "delete"; payload: { id: string } }
  | { type: "move"; payload: { id: string; status: TaskStatus } }
  | { type: "replaceAll"; payload: { tasks: Task[] } };

export function tasksReducer(state: Task[], action: TaskAction): Task[] {
  switch (action.type) {
    case "add": {
      const { id, input } = action.payload;
      const task: Task = {
        ...input,
        id,
        createdAt: new Date().toISOString(),
      };
      return [...state, task];
    }
    case "update": {
      const { id, updates } = action.payload;
      return state.map((t) => (t.id === id ? { ...t, ...updates } : t));
    }
    case "delete": {
      const { id } = action.payload;
      return state.filter((t) => t.id !== id);
    }
    case "move": {
      const { id, status } = action.payload;
      return state.map((t) => (t.id === id ? { ...t, status } : t));
    }
    case "replaceAll": {
      return action.payload.tasks;
    }
    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}