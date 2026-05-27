# STRUCTURE.md

## Directory Layout

```
/home/aziffo/Repositories/orca/
├── src/
│   ├── main/           # Electron main process
│   ├── renderer/       # React web app
│   ├── cli/            # CLI entry point
│   ├── relay/          # WebSocket relay process
│   ├── shared/         # Shared types and utilities (between processes)
│   ├── preload/        # Electron preload scripts
│   └── types/          # Type declarations
├── config/             # Build configs, tsconfig files, vitest
├── resources/          # App icons and assets
├── tests/              # E2E tests (Playwright)
├── tools/              # Utility scripts
├── docs/               # Documentation
├── mobile/             # Mobile-related assets
├── native/             # Native module hooks
├── components.json     # shadcn component registry
├── electron.vite.config.ts
├── vite.web.config.ts
├── package.json
├── pnpm-lock.yaml
└── tsconfig.json
```

## Key Source Locations

### Main Process (`src/main/`)

| Path | Purpose |
|------|---------|
| `index.ts` | Main entry point (55K LOC) |
| `hooks.ts` | Agent hook system |
| `persistence.ts` | SQLite persistence (123K LOC) |
| `updater.ts` | Auto-update system |
| `agent-detection.ts` | Detect running AI agents |
| `terminal-history.ts` | Terminal buffer persistence |
| `browser/` | Browser window management |
| `github/`, `gitlab/`, `gitea/` | VCS integrations |
| `linear/` | Linear integration |
| `ssh.ts` | SSH connection handling |
| `pty.ts` | PTY management |
| `worktree-removal-safety.ts` | Git worktree safety |

### Shared (`src/shared/`)

| Path | Purpose |
|------|---------|
| `agent-hook-listener.ts` | Hook listener system (84K) |
| `commit-message-agent-spec.ts` | Agent model registry |
| `automation-schedules.ts` | Automation scheduling |
| `agent-status-types.ts` | Agent state types |
| `constants.ts` | App constants |
| `types.ts` | Core type definitions |

### Renderer (`src/renderer/src/`)

| Path | Purpose |
|------|---------|
| `App.tsx` | Main React component (77K) |
| `components/` | React components |
| `hooks/` | Custom React hooks |
| `lib/` | Utility functions |
| `store/` | Zustand store definitions |
| `runtime/` | Runtime utilities |

### CLI (`src/cli/`)

| Path | Purpose |
|------|---------|
| `index.ts` | CLI entry point |
| `args.ts` | Argument parsing |
| `flags.ts` | CLI flags |
| `format.ts` | Code formatting integration |
| `handlers/` | Command handlers |
| `runtime-client.ts` | Runtime communication |

## Naming Conventions

- **Files:** `kebab-case.ts` for utilities, `PascalCase.tsx` for React components
- **Types:** `CamelCase` types defined in `src/shared/types.ts`
- **Tests:** `*.test.ts` adjacent to source files
- **Config:** TypeScript configs in `config/tsconfig.*.json`
