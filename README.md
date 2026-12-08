# react-sprintdesk

SprintDesk task management app — Day 1 foundation. Built with React, TypeScript, Vite, and Vitest.

## Prerequisites

- Node 24.23.0 (see `.nvmrc`)
- npm 10+

## Setup

nvm use
npm ci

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
│   │   └── components/
│   │       └── BrokenTaskList.tsx
│   └── rendering/
│       └── RenderingExperiments.tsx
├── lib/
│   ├── exercises.ts
│   └── javascript-practice.ts
└── test/
    └── setup.ts

docs/
├── baseline.md
├── rendering.md
└── defects-day01.md
```

## Testing

npm test

Covers the JS utilities, the task model, and every defect fixed in `BrokenTaskList`.

## Clone

git clone https://github.com/aswinsailesh2702/react-sprintdesk.git
cd react-sprintdesk
nvm use
npm ci

## Running

npm run dev

The app renders `BrokenTaskList` with seed tasks. It demonstrates the refactored component — add, complete, delete, sort, and filter tasks.