# Stack Research: Remote File Browser Integration

## Existing Stack (No Changes Needed)

The Orca codebase already has all required infrastructure. No new dependencies needed.

### SSH Browse Layer
- **`src/main/ipc/ssh-browse.ts`** — IPC handler `ssh:browseDir` using raw SSH exec channels
- Uses `command ls -1Ap` with shell escaping for safe remote directory listing
- Returns `{ entries: RemoteDirEntry[]; resolvedPath: string }`
- Handles tilde expansion via `$HOME` substitution
- **Confidence: HIGH** — production-tested, used by RemoteFileBrowser

### RemoteFileBrowser Component
- **`src/renderer/src/components/sidebar/RemoteFileBrowser.tsx`** (735 lines)
- Props: `targetId`, `initialPath`, `onSelect`, `onCancel`
- Features: directory navigation, filter/search, path-mode input, listing cache, keyboard handling
- Uses `window.api.ssh.browseDir({ targetId, dirPath })` for remote calls
- **Confidence: HIGH** — already used in RemoteStep flow

### Helper Utilities
- **`src/renderer/src/components/sidebar/remote-file-browser-helpers.ts`** (206 lines)
- Pure functions: `filterEntries`, `decideEnterAction`, `decideEscAction`, `joinPath`, `parentPath`, `parsePathInput`, `resolveSegmentStep`
- Type: `DirEntry { name, isDirectory }`
- **Confidence: HIGH** — unit tested

## What NOT to Add

| Approach | Why Not |
|----------|---------|
| SFTP library (ssh2-sftp-client) | Overkill — exec-based `ls` already works, avoids new dependency |
| New file browser component | Existing component is feature-complete for folder selection |
| VSCode-style tree view | Unnecessary complexity for folder picker use case |

---
*Research: 2026-05-28*
