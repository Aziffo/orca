# INTEGRATIONS.md

## External Services

### Linear
- **@Linear/sdk 82** — Issue tracking, project management
- Configured in `src/main/linear/`
- Used for agentic issue workflows

### GitHub
- Git operations and API integration
- Configured in `src/main/github/`
- Source control features

### GitLab
- Configured in `src/main/gitlab/`
- Source control features

### Gitea
- Configured in `src/main/gitea/`
- Source control (self-hosted git provider)

### PostHog
- **posthog-node 5.33** — Analytics
- Usage tracking and telemetry

## Database

### better-sqlite3 (Local)
- **Type:** SQLite via native Node module
- **Location:** User data directory
- **Use:** Persistence, settings, workspace metadata
- **Files:** `src/main/persistence.ts` (123K, core persistence layer)

## Auth Providers

### Claude Accounts
- `src/main/claude-accounts/`
- Claude API authentication

### Codex Accounts
- `src/main/codex-accounts/`
- Codex API authentication

## Shell & Terminal

### PTY (node-pty)
- Unix/Linux shell integration
- macOS shell integration
- Windows shell integration

### SSH (ssh2)
- Remote SSH connections
- Configured in `src/main/ssh.ts`

## Auto-Update

### Electron Updater
- **electron-updater 6.8** — Auto-update delivery
- Update channels (stable, beta, dev)
- Fallback mechanisms
- Prerelease feed support

## Speech Recognition

### Sherpa ONNX
- **sherpa-onnx 1.12** — Local speech-to-text
- Platform-specific binaries (darwin-arm64, darwin-x64, linux-arm64, linux-x64, win-x64)
- No cloud dependency for STT

## Communication

### WebSocket (ws)
- IPC between main and renderer
- Relay server communication
- Configured in `src/relay/`

## Environment Variables

See `.env.e2e` for test environment configuration.
