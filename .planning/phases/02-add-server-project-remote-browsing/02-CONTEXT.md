# Phase 2: Add Server Project Remote Browsing - Context

**Gathered:** 2026-05-30
**Status:** Ready for planning

<domain>
## Phase Boundary

Add remote folder browsing to the "Add a server project" form in `AddRepoDialog.tsx` (the `step === 'add' && isRuntimeEnvironmentActive` block, currently lines ~780-848). Today that form exposes only a manual text `<Input>` for `serverPath`. This phase gives users a visual Browse button that opens the existing `RemoteFileBrowser` to pick the path, reusing the remote-browse infrastructure built in Phase 1.

**Note on codebase state:** This phase was discussed against orca **v1.4.35** (merged 2026-05-30). The Phase 1 work (`fs.browseDir` relay handler, `browseRemoteFn` from the `useRemoteRepo` hook, shared `browsing`/`setBrowsing` state) is already integrated in `AddRepoDialog` and wired into `CreateStep`. Phase 2 reuses that same infrastructure — the SSH-target-vs-runtime-WebSocket gap that was Phase 1's main challenge is already solved.

</domain>

<decisions>
## Implementation Decisions

### Browse Trigger UX
- **D-01:** Browse button is a `FolderOpen` icon button (`variant="outline"`) placed in a flex row directly to the right of the "Server path" `<Input>`. Matches the Phase 1 CreateStep / RemoteStep pattern exactly.
- **D-02:** The existing 2-button grid below the input ("Add Git Project" / "Open as Folder") stays untouched.

### Post-Selection Behavior
- **D-03:** After selecting a folder, the browser writes the resolved absolute path into the `serverPath` field and returns to the form. Nothing is auto-triggered — the user still chooses "Add Git Project" or "Open as Folder" manually. No git auto-detection (explicitly rejected to avoid new detection logic and a loading state on selection; that would be its own phase if ever wanted).

### Initial Browse Path
- **D-04:** The browser always starts at `~` (home directory) when opened from the add-step. It does NOT reuse whatever the user already typed in `serverPath`. (This intentionally differs from Phase 1's CreateStep, which reused `createParent` — user's explicit choice for the add flow.)

### Carried Forward from Phase 1 (locked, do not re-decide)
- Browse replaces the entire dialog content while active; header swaps to "Browse remote filesystem".
- Browse button is disabled when no SSH/runtime browse capability is available.
- Manual text input always remains available as a fallback.
- Browse backend is `browseRemoteFn` from `useRemoteRepo` (already resolved in Phase 1 — no new RPC needed).

### Component Structure
- **D-05:** Extract the inline "Add a server project" JSX into its own component (e.g. `AddServerStep`) that receives `browsing` / `onBrowse` / `onCancelBrowse` / `browseFn` props, mirroring how `CreateStep` is structured. Rationale: the `browsing` flag from `useRemoteRepo` is shared across steps; a dedicated component avoids step-collision on that flag, keeps the 40k-line `AddRepoDialog` manageable, and is the cleaner ("more professional") approach the user asked for. The RemoteFileBrowser render lives inside this new component, same as CreateStep.

### Claude's Discretion
- Exact prop names and file location for the extracted `AddServerStep` component (planner decides, following the `AddRepoCreateStep.tsx` precedent).
- Whether the new component lives in its own file or alongside related step components.
- Error handling specifics for connection failures during browse (inherit Phase 1 behavior).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Integration Target (Add server project form)
- `src/renderer/src/components/sidebar/AddRepoDialog.tsx` — Parent dialog orchestrator. The "Add a server project" block is the inline JSX at `step === 'add' && isRuntimeEnvironmentActive` (~lines 780-848): `serverPath` state (line 81-82), `handleAddServerPath` (line 438), the `Server path` Input (line 797-806), and the "Add Git Project" / "Open as Folder" grid (line 808-824). The shared remote-browse state is destructured at lines 163-165 (`browsing`, `setBrowsing`, `browseRemoteFn`). CreateStep wiring at lines 1040-1065 is the prop-passing precedent to mirror.

### Phase 1 Precedent (the pattern to copy)
- `src/renderer/src/components/sidebar/AddRepoCreateStep.tsx` — `CreateStep` component showing how a step receives `browsing`/`onBrowse`/`onCancelBrowse`/`browseFn` props and renders `RemoteFileBrowser` inline with the "Browse remote filesystem" header swap (~line 272-290). This is the structural template for the new `AddServerStep`.
- `.planning/phases/01-createstep-remote-browsing/01-CONTEXT.md` — Phase 1 decisions; carries forward the browse-button style, replace-content display, disabled state, and fallback rules.

### RemoteFileBrowser Component
- `src/renderer/src/components/sidebar/RemoteFileBrowser.tsx` — The remote file browser. Props: `targetId`, `initialPath`, `onSelect`, `onCancel` (plus the Phase 1 additions for the pluggable browse fn).
- `src/renderer/src/components/sidebar/remote-file-browser-helpers.ts` — Pure utilities (filter, navigation, keyboard).

### Remote Browse Backend (built in Phase 1, reused as-is)
- `src/renderer/src/components/sidebar/AddRepoSteps.tsx` — `useRemoteRepo` hook exposes `browsing`, `setBrowsing`, `browseRemoteFn`. Also contains the `RemoteStep` inline-browser reference pattern.
- `src/relay/fs-handler.ts` — Relay `fs.browseDir` handler (line ~77, ~118) added in Phase 1.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `browseRemoteFn` + `browsing`/`setBrowsing` from `useRemoteRepo` — already destructured in `AddRepoDialog` (lines 163-165) and used for CreateStep. Directly reusable for the add-step.
- `RemoteFileBrowser` component + `fs.browseDir` relay handler — production-tested via Phase 1.
- `FolderOpen` lucide icon — already imported in `AddRepoDialog`.
- `CreateStep` prop shape — copy-paste-adapt template for `AddServerStep`.

### Established Patterns
- **Step component receives browse props** (CreateStep): `browsing`, `onBrowse`, `onCancelBrowse`, `browseFn`; renders RemoteFileBrowser internally with a DialogHeader swap.
- **Browse button**: icon-only `Button`, `variant="outline"`, `FolderOpen`, in a flex row next to the path input.
- **Path auto-fill**: `onSelect` writes the resolved path to parent state, then `setBrowsing(false)`.

### Integration Points
- The shared `browsing` flag is the one thing to be careful about — extracting `AddServerStep` (D-05) and guarding its RemoteFileBrowser render by the `add` step avoids both CreateStep and AddServerStep reacting to the same flag at once. Planner should confirm the flag is reset on step changes.
- `handleAddServerPath('git'|'folder')` (line 438) is unchanged — Browse only fills `serverPath`, it does not call this.

</code_context>

<specifics>
## Specific Ideas

- User considered git auto-detection on folder selection but rejected it after understanding it would add a detection RPC, a loading state, and self-changing button states. Keep both action buttons always enabled; the user decides which to press.
- "Lo más profesional" for structure → resolved to the component-extraction approach (D-05), consistent with CreateStep.

</specifics>

<deferred>
## Deferred Ideas

- **Git auto-detection on folder select** (highlight/pre-select "Add Git Project" vs "Open as Folder" based on presence of `.git/`). Out of scope for this phase; would be its own small phase if ever desired.

</deferred>

---

*Phase: 02-add-server-project-remote-browsing*
*Context gathered: 2026-05-30*
