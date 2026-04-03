# Replit Configuration

## Overview

This is a 2D web-based sniper/zombie defense game called "Sniper Elite." Players defend a position by shooting zombies that walk across the screen in waves, with escalating difficulty. Between waves, players can purchase upgrades (damage, reload speed, magazine size) using earned score points. The game features a tactical/night-vision UI theme, headshot mechanics, an ammo/reload system, and a persistent leaderboard backed by a PostgreSQL database.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend (React + Vite)
- **Framework**: React with TypeScript, bundled by Vite
- **Routing**: `wouter` for lightweight client-side routing (pages: Home, Game, Leaderboard, 404)
- **UI Components**: shadcn/ui component library (new-york style) built on Radix UI primitives with Tailwind CSS
- **Styling**: Tailwind CSS with CSS variables for a tactical/night-vision green-on-black theme. Custom fonts: Black Ops One (headings), Rajdhani (UI), Share Tech Mono (monospace)
- **State Management**: React hooks (`useState`, `useRef`, `useEffect`) for game state; TanStack React Query for server data (leaderboard)
- **Animations**: Framer Motion for UI transitions (shop overlay, scope effects, HUD elements)
- **Path aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Game Engine (Canvas-based)
- **Rendering**: HTML5 Canvas (vanilla, no game framework like Pixi.js)
- **Architecture**: Class-based game objects (`Zombie`, `Particle` in `GameEngine.ts`), constants in `constants.ts`
- **Game Loop**: `requestAnimationFrame` with delta time
- **Mechanics**: Hitscan shooting, headshot detection (top portion hitbox), wave-based spawning with increasing difficulty, ammo/reload system, upgrade shop between waves
- **Audio**: Web Audio API synthesized sound effects (no external audio files needed) — gunshots, reloads, hits, empty clicks
- **Game States**: MENU → PLAYING → RELOADING → SHOP → GAMEOVER

### Backend (Express + Node.js)
- **Framework**: Express 5 on Node.js, TypeScript compiled with `tsx`
- **API Pattern**: RESTful JSON API with shared route definitions in `shared/routes.ts`
- **Endpoints**:
  - `GET /api/scores` — Fetch top 10 leaderboard scores
  - `POST /api/scores` — Submit a new score (username, score, wave)
- **Validation**: Zod schemas shared between client and server via `shared/` directory
- **Dev Server**: Vite dev server middleware with HMR in development; static file serving in production
- **Build**: Custom build script using esbuild (server) + Vite (client), outputs to `dist/`

### Shared Code (`shared/`)
- **Schema** (`schema.ts`): Drizzle ORM table definitions and Zod insert schemas
- **Routes** (`routes.ts`): API route definitions with paths, methods, input/output schemas — acts as a contract between frontend and backend

### Database
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Connection**: `node-postgres` (pg) Pool via `DATABASE_URL` environment variable
- **Schema**: Single `scores` table with columns: `id` (serial PK), `username` (text), `score` (integer), `wave` (integer), `createdAt` (timestamp)
- **Migrations**: Drizzle Kit with `db:push` command for schema sync
- **Seeding**: Auto-seeds 3 sample scores on startup if table is empty

### Key Design Decisions

1. **Shared schemas between client and server**: The `shared/` directory contains both the database schema and API route contracts, ensuring type safety across the full stack. This prevents API mismatches and enables client-side validation using the same Zod schemas.

2. **Canvas over game frameworks**: Vanilla HTML5 Canvas was chosen over Pixi.js for simplicity and smaller bundle size. The game uses placeholder shapes (rectangles/circles) structured so sprites can be swapped in later.

3. **Synthesized audio**: The Web Audio API generates all sound effects procedurally, eliminating the need for audio asset files while keeping the game functional.

4. **Monorepo structure**: Client, server, and shared code live in one repository with path aliases, making it easy to share types and schemas without publishing packages.

## External Dependencies

- **PostgreSQL**: Required database, connected via `DATABASE_URL` environment variable. Used for persistent leaderboard storage.
- **No external APIs or third-party services**: The app is self-contained. Audio is synthesized, visuals use placeholder shapes, and there are no auth providers or external integrations.
- **Key npm packages**: `drizzle-orm` + `drizzle-kit` (ORM/migrations), `express` (server), `react` + `vite` (frontend), `@tanstack/react-query` (data fetching), `framer-motion` (animations), `zod` (validation), `wouter` (routing), Radix UI primitives + shadcn/ui (component library)