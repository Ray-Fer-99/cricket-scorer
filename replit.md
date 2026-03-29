# Workspace

## Overview

Full-stack Cricket Scoring web application. pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite, Tailwind CSS, shadcn/ui, React Query

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server (routes for matches, players, balls)
│   └── cricket-scorer/     # React + Vite frontend (CricTracker app)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           ├── matches.ts  # Matches table
│           ├── players.ts  # Players table
│           └── balls.ts    # Ball events table
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Cricket Scoring App — Features

- **Match Setup**: Create matches with Team A/B names and over count
- **Player Management**: Add players for each team
- **Live Scoring**: Score each ball (0-6 runs, wicket, wide, no ball)
- **Undo**: Undo the last ball
- **Scoreboard**: Batting and bowling scorecards with live stats
- **Match Summary**: Winner, scores, Man of the Match (Runs*1 + Wickets*20)

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## API Endpoints

All routes prefixed with `/api`:

| Method | Path | Description |
|--------|------|-------------|
| GET | /matches | List all matches |
| POST | /matches | Create a new match |
| GET | /matches/:id | Get full match detail |
| POST | /matches/:id/players | Add player to match |
| POST | /matches/:id/balls | Record a ball event |
| POST | /matches/:id/balls/undo | Undo last ball |
| POST | /matches/:id/complete | Complete match + summary |

## Packages

### `artifacts/cricket-scorer` (`@workspace/cricket-scorer`)

React + Vite frontend. Pages: Dashboard, Match Setup, Live Scoring, Scoreboard, Match Summary.

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes in `src/routes/matches.ts`.

### `lib/db` (`@workspace/db`)

Drizzle ORM schema: `matches`, `players`, `balls` tables.

- Run migrations: `pnpm --filter @workspace/db run push`

### `lib/api-spec` (`@workspace/api-spec`)

OpenAPI 3.1 spec in `openapi.yaml`. Run codegen: `pnpm --filter @workspace/api-spec run codegen`
