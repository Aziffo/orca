# Research Summary: Remote Folder Browser Integration

## Stack
No new dependencies needed. Existing `RemoteFileBrowser` component + `ssh:browseDir` IPC handler are production-ready and just need to be wired into two additional dialog flows.

## Table Stakes Features
- Browse button (FolderOpen icon) next to path input fields
- Inline RemoteFileBrowser rendering (toggle `browsing` state)
- Path auto-fill from folder selection
- Cancel returns to form with state preserved
- Manual path input kept as fallback

## Architecture
Follow the established RemoteStep pattern: `useState(false)` for browsing toggle, conditional render of `RemoteFileBrowser`, `onSelect` callback writes path back to parent state. Key challenge is resolving `targetId` from the active runtime environment.

## Watch Out For
1. **targetId resolution** — runtime environment ID vs SSH target ID must be traced
2. **Local flow preservation** — browse button only when `isRuntimeEnvironmentActive`
3. **Dialog height** — verify RemoteFileBrowser fits in dialog (likely fine, same dialog as RemoteStep)

## Confidence
HIGH — this is a component reuse task, not a greenfield build. All infrastructure exists and is tested.

---
*Synthesized: 2026-05-28*
