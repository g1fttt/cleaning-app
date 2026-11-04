# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## How to collaborate here

The user writes all of the code in this project themselves. Give hints, explanations, pointers to docs/APIs, and point out pitfalls — **do not write implementation code or edit source files unless the user explicitly asks for it**. Reviewing the user's code and running read-only checks (lint, build, tests, `git status`) is fine. Respond in Russian.

## Project

A Habitica-style web app for distributing household chores within a family "team". Admins create tasks, members claim and complete them, and every completion immediately deals damage to a shared boss that must be defeated before an admin-set deadline. Damage scaling must make solo kills impossible and reward splitting work evenly.

`ROADMAP.md` is the source of truth for the plan: data model, damage mechanics, stage-by-stage checklist, and the 6-week schedule (submission ≈ mid-December 2026). Check it before giving advice so hints match the agreed decisions and current stage.

## Commands

`client/` and `server/` are separate npm projects (no workspaces); run commands inside each folder.

Server (`server/`):
- `npm run dev` — `node --watch --env-file=.env src/index.js` (requires `server/.env` to exist)
- `npm start` — same without watch
- `npm test` — `node --test` (built-in runner, picks up `*.test.js`)
- single test file: `node --test path/to/file.test.js`; single test by name: add `--test-name-pattern="<name>"`
- `npm run lint` / `npm run format`

Client (`client/`):
- `npm run dev` — Vite dev server on http://localhost:5173
- `npm run build` / `npm run preview`
- `npm run lint` / `npm run format`

## Architecture and agreed decisions

- **Stack:** plain JavaScript (ESM) everywhere, type-checked in the editor via `checkJs` + JSDoc (no TypeScript build). Vue 3 + Vite + vue-router + Pinia on the client; Express 5 + `better-sqlite3` on the server; raw SQL, no ORM.
- **Module resolution differs per side on purpose:** `client/jsconfig.json` uses `moduleResolution: "bundler"` (Vite resolves imports, `@/` alias → `client/src`); `server/jsconfig.json` uses `module: "nodenext"` (Node runs the code directly, so relative imports need `.js` extensions and there is no `@/` alias — use `package.json` `"imports"` with `#` keys if short paths are wanted).
- **Dev wiring:** the client calls the API under `/api`, and Vite's `server.proxy` forwards it to Express (the proxy and the server port are not set up yet). In production Express is meant to serve `client/dist` plus `/api` from one process.
- **Database:** synchronous `better-sqlite3`, chosen so `db.transaction(fn)` is atomic — the task-completion flow (status change → damage calc → contribution log → win check) must run inside one transaction with no `await` inside. Enable `PRAGMA foreign_keys = ON` and WAL. Store events (a `contributions` log) rather than counters; boss HP and player power are derived from it.
- **Damage mechanics:** boss HP is snapshotted at raid start as `max_hp = k · Σ base(difficulty)` of open tasks (`k < 1`); fair share `F = max_hp / N`; piecewise diminishing returns (coefficient α above F) applied incrementally per task; a cap on concurrently claimed tasks. The boss is picked automatically from an in-code catalog by fair share F and stored as `raids.boss_key`. The team evenness bonus is postponed past MVP. Deadlines are resolved lazily on request, not by cron. The damage logic is planned as a pure module under `server/src/game/` with balance constants in one config.
- **Fixed-value fields** (task/raid status, role, difficulty) go through a constants module and matching `CHECK (... IN (...))` constraints in the schema, instead of string literals scattered in code.

## Tooling notes

- One shared `.prettierrc.json` at the repo root (no semicolons, double quotes, width 100); both sides pin the same Prettier version — keep them in sync.
- Each side has its own `eslint.config.js` (browser globals + Vue plugin on the client, Node globals on the server).
- Node `^22.18.0 || >=24.12.0`. `better-sqlite3` is a native module: install dependencies on the target machine rather than copying `node_modules`.
