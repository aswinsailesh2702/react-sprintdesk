import { TasksProvider } from "./features/tasks/TasksProvider";
import { TaskList } from "./features/tasks/components/TaskList";
import "./App.css";

function App() {
  return (
    <TasksProvider>
      <TaskList />
    </TasksProvider>
  );
}

export default App;