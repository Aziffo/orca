# ARCHITECTURE.md

## Architecture Pattern

Multi-process Electron application with a **main process**, **renderer process**, **CLI process**, and **relay process**.

## Process Layers

### Main Process (`src/main/`)
- Electron main entry: `src/main/index.ts` (55K LOC)
- Manages window lifecycle, IPC, native integrations
- Runs as primary Electron process
- Key subsystems:
  - **Hooks runner** (`hooks.ts` / `hooks-runner.test.ts`) — Agent hook system
  - **Persistence** (`persistence.ts` 123K) — SQLite data layer
  - **Updater** (`updater.ts` 35K) — Auto-update logic
  - **Agent detection** (`agent-detection.ts` 19K) — Detects running agents
  - **Terminal history** (`terminal-history.ts` 12K)
  - **Worktree management** (`worktree-removal-safety.ts`)
  - **Hooks listener** (`agent-hook-listener.ts` 84K)

### Renderer Process (`src/renderer/`)
- React 19 web app
- Bundled with Vite, served by Electron
- `src/renderer/src/App.tsx` (77K) — Main UI component

### CLI Process (`src/cli/`)
- `src/cli/index.ts` — CLI entry point
- Commands for terminal usage, format, etc.

### Relay Process (`src/relay/`)
- WebSocket relay for agent communication
- Separate process, runs alongside main

## Data Flow

```
User Input → Renderer (React) → IPC → Main Process → Native APIs
                                       ↓
                              SQLite (better-sqlite3)
                              Git (simple-git)
                              Shell (node-pty/ssh2)
```

Agent communication flows through the relay WebSocket server.

## Key Abstractions

### Agent Hook System (`src/shared/agent-hook-listener.ts`)
- Hooks into agent start/stop/error events
- Enables automation trigger system
- `src/shared/automation-schedules.ts` — Scheduled automations

### IPC Bridge
- `src/main/ipc/` — IPC handlers
- `src/shared/browser-annotation-viewport-bridge.ts` — Browser viewport sync

### Commit Message Agents (`src/shared/commit-message-agent-spec.ts`)
- Pluggable commit message generation
- Supports: claude, codex, opencode, pi, amp, cursor, kimi, copilot
- Each agent has model definitions and binary detection

## Entry Points

- **Electron main:** `electron.vite.config.ts` → main process
- **Web renderer:** `vite.web.config.ts` → React app
- **CLI:** `src/cli/index.ts` → `orca` / `orca-dev` binaries
