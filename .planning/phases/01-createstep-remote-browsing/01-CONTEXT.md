# Phase 1: CreateStep Remote Browsing - Context

**Gathered:** 2026-05-28
**Status:** Ready for planning

<domain>
## Phase Boundary

Add remote folder browsing to the "Start a new project" (CreateStep) dialog when connected to a remote Orca Server. Users currently must type server paths manually — this phase gives them a visual file browser to select the parent directory.

</domain>

<decisions>
## Implementation Decisions

### Browse Trigger UX
- Browse button is a FolderOpen icon button placed next to the path input field
- Matches the existing pattern in `RemoteStep` (`AddRepoSteps.tsx:286-294`)

### Browse Display Mode
- When browsing is active, the RemoteFileBrowser replaces the entire dialog content (same as RemoteStep pattern)
- Dialog header changes to "Browse remote filesystem" with description "Navigate to a directory and click Select to choose it."
- Name and Kind fields are hidden while browsing (they reappear when browsing ends)

### Initial Browse Path
- Browser starts at `~` (home directory) by default
- If `createParent` already has a value, use that as `initialPath` instead

### Disabled State
- Browse button is disabled when no SSH connection or runtime browsing capability is available
- Manual text input always remains available as fallback

### Claude's Discretion
- How to resolve the browsing backend (SSH target vs runtime RPC `fs.readDir` vs new unrestricted browse RPC) — planner should investigate the cleanest approach
- Whether to refactor `RemoteFileBrowser` to accept a pluggable browse function or create a thin adapter
- Error handling specifics for connection failures during browse

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### RemoteFileBrowser Component
- `src/renderer/src/components/sidebar/RemoteFileBrowser.tsx` — The existing remote file browser component (735 lines). Props: `targetId`, `initialPath`, `onSelect`, `onCancel`. Uses `window.api.ssh.browseDir()`.
- `src/renderer/src/components/sidebar/remote-file-browser-helpers.ts` — Pure utility functions for the browser (filter, path navigation, keyboard handling).
- `src/renderer/src/components/sidebar/remote-file-browser-helpers.test.ts` — Unit tests for helpers.

### Integration Target (CreateStep)
- `src/renderer/src/components/sidebar/AddRepoCreateStep.tsx` — The CreateStep component and `useCreateRepo` hook. `handlePickParent` (line 51-63) currently shows a toast error for remote environments. `CreateStep` UI (line 280-435) renders the form with `manualParentEntry` mode.
- `src/renderer/src/components/sidebar/AddRepoDialog.tsx` — Parent dialog orchestrator. Lines 672-694 wire CreateStep props. Line 134: `isRuntimeEnvironmentActive` check. Line 679: `manualParentEntry={isRuntimeEnvironmentActive}`.

### Existing Pattern (RemoteStep)
- `src/renderer/src/components/sidebar/AddRepoSteps.tsx` — Lines 192-309: `RemoteStep` component with inline `RemoteFileBrowser` integration. This is the reference pattern: `useState(false)` for browsing toggle, conditional render, `onSelect`/`onCancel` callbacks.

### SSH Browse Backend
- `src/main/ipc/ssh-browse.ts` — IPC handler `ssh:browseDir` using raw SSH exec. Returns `{ entries: RemoteDirEntry[]; resolvedPath: string }`. Note the comment about relay `fs.readDir` enforcing workspace root ACLs.
- `src/main/ipc/ssh-browse.test.ts` — Tests for SSH browse handler.

### Runtime Environment System
- `src/shared/runtime-environments.ts` — Runtime environment schema and types. Environments connect via WebSocket, NOT SSH.
- `src/renderer/src/runtime/runtime-rpc-client.ts` — `getActiveRuntimeTarget()` returns `{ kind: 'local' }` or `{ kind: 'environment', environmentId }`. `callRuntimeRpc()` for remote RPC calls.
- `src/renderer/src/runtime/runtime-file-client.ts` — File operations via runtime RPC. Line 184: uses `window.api.fs.readDir` which has ACL restrictions.

### Relay Filesystem
- `src/relay/fs-handler.ts` — Relay's `fs.readDir` handler. Enforces workspace root ACLs.
- `src/main/providers/ssh-filesystem-provider.ts` — SSH filesystem provider using relay's `fs.readDir`.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `RemoteFileBrowser` component — fully featured, production-tested, 735 lines of browsing UI
- `remote-file-browser-helpers.ts` — pure functions for path manipulation and filtering
- `ssh:browseDir` IPC handler — raw SSH exec directory listing with shell escaping
- `FolderOpen` lucide icon — already imported in AddRepoSteps

### Established Patterns
- **Inline browsing toggle** (RemoteStep): `const [browsing, setBrowsing] = useState(false)` → conditional render of RemoteFileBrowser with DialogHeader swap
- **Browse button**: Icon-only `Button` with `variant="outline"`, `size="sm"`, `FolderOpen` icon, placed next to path input in a flex row
- **Path auto-fill**: `onSelect` callback writes selected path to parent state, then `setBrowsing(false)`

### Integration Points
- `AddRepoCreateStep.tsx:51-63` — `handlePickParent` needs remote browse path instead of toast error
- `AddRepoCreateStep.tsx:376-421` — Location section with `manualParentEntry` branch needs Browse button
- `AddRepoDialog.tsx:672-694` — CreateStep prop wiring, may need additional props for browsing state
- Runtime environment ↔ SSH target gap: `RemoteFileBrowser` requires SSH `targetId`, but runtime environments use WebSocket `environmentId`. This is the key technical challenge.

</code_context>

<specifics>
## Specific Ideas

The key technical challenge is that `RemoteFileBrowser` uses SSH targets (`window.api.ssh.browseDir({ targetId, dirPath })`) while the runtime environment uses WebSocket connections (`callRuntimeRpc`). Options for the planner to evaluate:
1. Add an unrestricted `fs.browseDir` RPC method to the runtime server and make `RemoteFileBrowser` accept a pluggable browse function
2. Require users to have an SSH target configured and add SSH target selection to the dialog
3. Add a browse capability to the runtime environment's relay that bypasses ACLs

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 01-createstep-remote-browsing*
*Context gathered: 2026-05-28*
