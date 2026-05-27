# CONCERNS.md

## Technical Debt

### Large Monolithic Files
- `src/main/persistence.ts` — 123K LOC, massive SQLite abstraction
- `src/main/index.ts` — 55K LOC, main process entry
- `src/shared/agent-hook-listener.ts` — 84K LOC, hook system
- `src/main/updater.ts` — 35K LOC, update logic
- `src/renderer/src/App.tsx` — 77K LOC, massive React component

These files need splitting into smaller, focused modules.

### Test File Sizes
- `src/main/persistence.test.ts` — 155K (largest test file)
- `src/main/updater.test.ts` — 73K
- These may indicate over-testing or need for test parallelization

## Performance Concerns

### Electron Main Process
- Single main process managing many responsibilities
- IPC bottleneck potential with large messages
- Terminal history persistence on every write

### Large File Handling
- `workspace-space-analysis.ts` — scans large directories
- Could be blocking for large monorepos

## Security

### Shell Command Injection
- `node-pty` and `ssh2` run shell commands
- `src/main/pwsh.ts`, `src/main/shell-templates.ts` — shell integration
- Ensure proper input sanitization

### Credentials Storage
- Uses `better-sqlite3` for local storage
- No encryption noted for stored credentials
- Claude/Codex account tokens stored locally

## Fragile Areas

### Auto-Update System
- `updater.ts` + related files — complex state machine
- Multiple update channels (stable, beta, dev)
- Prerelease feed parsing can fail silently

### Git Worktree Operations
- `worktree-removal-safety.ts` — safety checks for git worktree deletion
- Orphan git directories and proof validation
- Can fail in unusual git states

### Computer Use Native
- Native browser automation (`agent-browser`, `computer/`)
- macOS-specific entitlements (`verify:macos-entitlements`)
- Cross-platform support needs careful testing

## Platform-Specific Code

- Windows: `src/main/win32-utils.ts`, WS1L detection
- macOS: Sleep assertions, macOS install
- Linux: `src/main/linux-lid-sleep-assertion.ts`, `src/main/wsl.ts`
- All three need parity for core features

## Dependencies

### Native Modules
- `better-sqlite3`, `node-pty`, `sherpa-onnx` — native rebuilds on install
- Platform-specific optional deps (`.npmrc` indicates this)

### Stability Risk
- PostHog: Tracks usage data (privacy consideration)
- @Linear/sdk: API stability depends on Linear

## Testing Gaps

- No unit tests for `src/main/browser/` subsystem
- E2E tests run against full Electron (slow)
- No integration tests for IPC message passing
