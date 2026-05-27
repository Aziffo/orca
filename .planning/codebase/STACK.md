# STACK.md

## Languages & Runtimes

- **TypeScript** (primary language for all non-native code)
- **Node.js 24** (engine requirement)
- **React 19** (UI framework)
- **Electron 41** (desktop shell)
- **Vite 7** (web build tool)

## Build & Tooling

- **electron-vite 5** — Electron + Vite integration
- **Vite 7** — Web renderer build
- **TypeScript 5.9** — Type checking
- **Oxlint 1.63 + Oxfmt 0.41** — Linting and formatting
- **Playwright 1.59** — E2E testing
- **Vitest 4.1** — Unit testing
- **pnpm 10.24** — Package manager

## UI Framework

- **React 19** with **TypeScript**
- **TailwindCSS 4.2** + **shadcn 4.7** — Styling and components
- **Radix UI 1.4** — Headless UI primitives
- **Tiptap 3.22** — Rich text/editor
- **Monaco Editor 0.55** — Code editor
- **xTerminal 6.1** — Terminal emulator
- **Mermaid 11.15** — Diagrams
- **KaTeX + remark-math** — Math rendering

## State & Data

- **Zustand 5** — State management
- **better-sqlite3 12** — Local database
- **node-pty 1.1** — PTY for terminals
- **YAML 2.8** — Config parsing

## Desktop & OS Integration

- **Electron 41** — Cross-platform desktop
- **electron-updater 6.8** — Auto-updates
- **node-pty** — Unix(linux/macos) shell PTY
- **ssh2 1.17** — SSH connections
- **simple-git 3.36** — Git operations
- **@dnd-kit** — Drag and drop
- **DOMPurify 3.4** — HTML sanitization

## Agent/Runtime Integration

- **ws 8.20** — WebSocket (IPC/relay)
- **agent-browser 0.24** — Browser automation
- **sherpa-onnx 1.12** — Local speech-to-text (ONNX)
- **@Linear/sdk 82** — Linear integration
- **PostHog 5** — Analytics

## Key Files

- `electron.vite.config.ts` — Main build config
- `vite.web.config.ts` — Web renderer build
- `config/tsconfig.node.json` — Main process TS
- `config/tsconfig.web.json` — Web process TS
- `config/tsconfig.cli.json` — CLI TS
- `config/vitest.config.ts` — Test runner config
- `config/electron-builder.config.cjs` — Packaging
