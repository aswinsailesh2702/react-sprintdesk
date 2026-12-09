# react-sprintdesk

SprintDesk task management app. Built with React, TypeScript, Vite, and Vitest.

## Prerequisites

- Node 24.23.0 (see `.nvmrc`)
- npm 10+

## Setup

```bash
nvm use
npm ci
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite dev server at http://localhost:5173 |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run the TypeScript compiler in build mode |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:coverage` | Run tests with a V8 coverage report |

## Project layout

```
src/
├── features/
│   ├── tasks/
│   │   ├── model.ts
│   │   ├── tasksReducer.ts
│   │   ├── TasksContext.ts
│   │   ├── TasksProvider.tsx
│   │   ├── TaskForm.tsx
│   │   └── components/
│   │       ├── TaskList.tsx
│   │       └── BrokenTaskList.tsx
│   └── rendering/
│       └── RenderingExperiments.tsx
├── hooks/
│   ├── useLocalStorage.ts
│   ├── useDebouncedValue.ts
│   └── useTaskFilters.ts
├── exercises/
│   └── effect-exercises.tsx
├── lib/
│   ├── exercises.ts
│   └── javascript-practice.ts
└── test/
    └── setup.ts

docs/
├── baseline.md
├── rendering.md
├── defects-day01.md
├── state-map.md
└── effects.md
```

## Testing

```bash
npm test
```

Covers the JS utilities, the task model, the reducer, the form, the context provider, the custom hooks, the effect exercises, and the task list view. 68 tests.

## Clone

```bash
git clone https://github.com/aswinsailesh2702/react-sprintdesk.git
cd react-sprintdesk
nvm use
npm ci
```

## Running

```bash
npm run dev
```

The app renders the SprintDesk task list with search, status and priority filters, sorting, per-status counts, and create/edit/delete/move actions. Tasks persist to `localStorage`.

## Docs

- `docs/baseline.md` — Day 1 self-assessment
- `docs/rendering.md` — five React rendering model experiments
- `docs/defects-day01.md` — five defects fixed in `BrokenTaskList`
- `docs/state-map.md` — Day 2 state ownership map
- `docs/effects.md` — three Effect bugs and their fixes