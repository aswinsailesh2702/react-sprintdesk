import { createContext, useContext } from "react";
import type { Task } from "./model";
import type { TaskAction } from "./tasksReducer";

export const TasksStateContext = createContext<Task[] | null>(null);
export const TasksDispatchContext = createContext<React.Dispatch<TaskAction> | null>(null);

export function useTasksState(): Task[] {
  const state = useContext(TasksStateContext);
  if (state === null) {
    throw new Error("useTasksState must be used inside a TasksProvider");
  }
  return state;
}

export function useTasksDispatch(): React.Dispatch<TaskAction> {
  const dispatch = useContext(TasksDispatchContext);
  if (dispatch === null) {
    throw new Error("useTasksDispatch must be used inside a TasksProvider");
  }
  return dispatch;
}

export function useTasks() {
  return {
    tasks: useTasksState(),
    dispatch: useTasksDispatch(),
  };
}