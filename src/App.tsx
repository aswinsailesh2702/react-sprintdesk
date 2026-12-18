import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { queryClient } from "./shared/query/queryClient";
import { ErrorBoundary } from "./shared/components/ErrorBoundary";
import { TasksProvider } from "./features/tasks/TasksProvider";
import { TaskList } from "./features/tasks/components/TaskList";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary
        fallback={(error, reset) => (
          <div role="alert" style={{ padding: 24 }}>
            <h2>Something went wrong</h2>
            <p>{error.message}</p>
            <button type="button" onClick={reset}>
              Try again
            </button>
          </div>
        )}
      >
        <TasksProvider>
          <TaskList />
        </TasksProvider>
      </ErrorBoundary>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;