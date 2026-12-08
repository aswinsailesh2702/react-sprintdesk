import { BrokenTaskList } from "./features/tasks/components/BrokenTaskList";

const seedTasks = [
  { id: "1", title: "Write tests", done: false, priority: "high" as const },
  { id: "2", title: "Read React docs", done: true, priority: "medium" as const },
  { id: "3", title: "Ship Day 1", done: false, priority: "low" as const },
];

function App() {
  return <BrokenTaskList initialTasks={seedTasks} />;
}

export default App;