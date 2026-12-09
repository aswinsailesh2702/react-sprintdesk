import { useReducer, useEffect, type ReactNode } from "react";
import { tasksReducer } from "./tasksReducer";
import type { Task } from "./model";
import { TasksStateContext, TasksDispatchContext } from "./TasksContext";
import { useLocalStorage } from "../../hooks/useLocalStorage";

interface TasksProviderProps {
  children: ReactNode;
  initialTasks?: Task[];
}

const STORAGE_KEY = "sprintdesk.tasks";

export function TasksProvider({ children, initialTasks = [] }: TasksProviderProps) {
  const [stored, setStored] = useLocalStorage<Task[]>(STORAGE_KEY, initialTasks);
  const [tasks, dispatch] = useReducer(tasksReducer, stored);

  useEffect(() => {
    setStored(tasks);
  }, [tasks, setStored]);

  return (
    <TasksStateContext.Provider value={tasks}>
      <TasksDispatchContext.Provider value={dispatch}>
        {children}
      </TasksDispatchContext.Provider>
    </TasksStateContext.Provider>
  );
}