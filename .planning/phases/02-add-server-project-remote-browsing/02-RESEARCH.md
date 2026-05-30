# Phase 2: Add Server Project Remote Browsing — Research

**Researched:** 2026-05-30
**Domain:** React component extraction and prop-wiring in an Electron/Vite/TypeScript renderer; reuse of Phase 1 remote-browse infrastructure
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** Browse button is a `FolderOpen` icon button (`variant="outline"`) placed in a flex row directly to the right of the "Server path" `<Input>`. Matches Phase 1 CreateStep / RemoteStep pattern exactly.
- **D-02:** The existing 2-button grid below the input ("Add Git Project" / "Open as Folder") stays untouched.
- **D-03:** After selecting a folder, the browser writes the resolved absolute path into `serverPath` and returns to the form. Nothing is auto-triggered.
- **D-04:** The browser always starts at `~` (home directory). It does NOT reuse whatever is in `serverPath`. Deliberate divergence from Phase 1's CreateStep.
- **D-05:** Extract the inline "Add a server project" JSX into its own component (`AddServerStep`) that receives `browsing` / `onBrowse` / `onCancelBrowse` / `browseFn` props, mirroring how `CreateStep` is structured.
- Carried forward from Phase 1: Browse replaces entire dialog content; header swaps to "Browse remote filesystem"; Browse button is disabled when no SSH/runtime browse capability is available; manual text input always remains available; backend is `browseRemoteFn` from `useCreateRepo` (no new RPC needed).

### Claude's Discretion

- Exact prop names and file location for the extracted `AddServerStep` component (following `AddRepoCreateStep.tsx` precedent).
- Whether the new component lives in its own file or alongside related step components.
- Error handling specifics for connection failures during browse (inherit Phase 1 behavior).

### Deferred Ideas (OUT OF SCOPE)

- Git auto-detection on folder select (no `.git/` probe, no pre-selecting "Add Git Project").
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| ADD-01 | User sees a Browse button next to the Server path field | D-01; CreateStep `manualParentEntry` row at lines 365-384 of AddRepoCreateStep.tsx is the exact structural template |
| ADD-02 | User can open RemoteFileBrowser inline within the Add dialog by clicking Browse | D-05; `browsing` flag gates `<RemoteFileBrowser>` render inside AddServerStep, same as CreateStep lines 272-293 |
| ADD-03 | User can navigate the remote filesystem and select a folder as server project path | `RemoteFileBrowser` handles all navigation; production-tested in Phase 1 |
| ADD-04 | Selected remote path auto-fills the Server path field after selection | `onSelect` callback sets `serverPath` state and calls `setBrowsing(false)` |
| ADD-05 | User can cancel browsing and return to form with previous state preserved | `onCancelBrowse` / `onCancel` calls `setBrowsing(false)`; `serverPath` unchanged |
| ADD-06 | Manual path input remains available as fallback alongside Browse button | Input stays in the flex row; Browse button is additive only |
| TARGET-02 | RemoteFileBrowser receives the correct SSH target ID from the active runtime environment in Add step | `browseRemoteFn` from `useCreateRepo` already calls `callRuntimeRpc` with `{ kind: 'environment', environmentId: envId }` — same fn used for CreateStep in Phase 1 |
</phase_requirements>

---

## Summary

Phase 2 is a pattern-replication task. The entire remote-browse infrastructure — the `fs.browseDir` relay RPC, the `browseRemoteFn` callback, the pluggable `browseFn` prop on `RemoteFileBrowser`, and the `browsing`/`setBrowsing` flag from `useCreateRepo` — was built and verified in Phase 1. All of it is already imported and destructured in `AddRepoDialog.tsx`. The only Phase 1 output that `AddRepoDialog` currently uses that infrastructure for is `CreateStep` (wired at lines 1040-1065).

This phase adds a second consumer of that same infrastructure: a new `AddServerStep` component that hosts the inline "Add a server project" JSX currently at lines 780-848 of `AddRepoDialog.tsx`. The component mirrors `CreateStep`/`AddRepoCreateStep.tsx` structurally: it receives `browsing`, `onBrowse`, `onCancelBrowse`, and `browseFn` as props, renders `RemoteFileBrowser` inline when `browsing === true` with a `DialogHeader` swap, and renders the normal form otherwise.

The main implementation risks are: (1) the `browsing` flag is shared — AddServerStep must only render its `RemoteFileBrowser` when `step === 'add'` to avoid colliding with CreateStep when both steps could theoretically react to the same flag; (2) the file-line-count limit — `AddRepoCreateStep.tsx` is already at 432 lines (≈388 counted by oxlint), so the new component must go in its own file to stay under the 400-line TSX limit; (3) `AddRepoDialog.tsx` already has `/* eslint-disable max-lines */` so adding the new import and wiring (~20 lines, replacing ~70 lines of inline JSX) will actually reduce its effective line count.

**Primary recommendation:** Create `src/renderer/src/components/sidebar/AddRepoServerStep.tsx` containing `AddServerStep` and its prop type. Wire it into `AddRepoDialog.tsx` the same way `CreateStep` is wired. Initial `browsing` path hardcoded to `'~'` (D-04).

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Browse button + form layout | Frontend (renderer component) | — | Purely UI; lives in AddServerStep |
| `browsing` state ownership | Frontend (AddRepoDialog via useCreateRepo) | — | Shared hook; Dialog owns the flag and passes it down |
| Remote directory listing | API/Backend (relay `fs.browseDir`) | — | Phase 1 handler already in `src/relay/fs-handler.ts:118-137`; no change needed |
| SSH/runtime target resolution | Frontend (browseRemoteFn / callRuntimeRpc) | — | Already solved in Phase 1; `browseRemoteFn` reads `activeRuntimeEnvironmentId` from store |
| Path auto-fill on select | Frontend (AddRepoDialog `setServerPath`) | — | `onSelect` closure writes to parent state |

---

## Standard Stack

No new packages. All required pieces already exist in the codebase.

| Asset | Location | Purpose |
|-------|----------|---------|
| `RemoteFileBrowser` | `src/renderer/src/components/sidebar/RemoteFileBrowser.tsx` | The file browser UI |
| `browseRemoteFn` | `useCreateRepo` hook in `AddRepoCreateStep.tsx` | Runtime RPC wrapper for `fs.browseDir` |
| `browsing` / `setBrowsing` | `useCreateRepo` return value, destructured in `AddRepoDialog.tsx` lines 163-165 | Shared flag controlling browse mode |
| `fs.browseDir` relay handler | `src/relay/fs-handler.ts:118-137` | Server-side directory listing; no ACL restrictions |
| `Button`, `Input`, `DialogHeader`, `DialogTitle`, `DialogDescription` | `src/renderer/src/components/ui/` | All installed; no new shadcn registry blocks needed |
| `FolderOpen` | `lucide-react`, already imported in `AddRepoDialog.tsx` line 4 | Browse button icon |

### Installation

No packages to install.

---

## Package Legitimacy Audit

Not applicable — no new external packages are introduced by this phase.

---

## Architecture Patterns

### System Architecture Diagram

```
User clicks Browse button (AddServerStep)
    │
    ▼
onBrowse() → setBrowsing(true) [AddRepoDialog]
    │
    ▼
AddServerStep renders RemoteFileBrowser
    │  initialPath="~"  browseFn=browseRemoteFn  targetId="runtime"
    ▼
RemoteFileBrowser.fetchListing(dirPath)
    │  uses browseFn (not window.api.ssh.browseDir)
    ▼
browseRemoteFn({ targetId: "runtime", dirPath })
    │  callRuntimeRpc(environment, "fs.browseDir", { dirPath })
    ▼
relay FsHandler.browseDir() → { resolvedPath, entries }
    │
    ▼
User selects folder → onSelect(resolvedPath)
    │
    ▼
setServerPath(resolvedPath) + setBrowsing(false) [AddRepoDialog]
    │
    ▼
Form returns to normal; serverPath auto-filled
```

### Recommended Project Structure

New file:

```
src/renderer/src/components/sidebar/
├── AddRepoServerStep.tsx     # new — AddServerStep component + AddServerStepProps type
├── AddRepoDialog.tsx         # modified — import AddServerStep; replace inline step === 'add' && isRuntimeEnvironmentActive block
├── AddRepoCreateStep.tsx     # not modified
├── AddRepoSteps.tsx          # not modified
└── RemoteFileBrowser.tsx     # not modified
```

### Pattern 1: AddServerStep component structure (mirrors CreateStep)

The exact template to follow is `CreateStep` in `AddRepoCreateStep.tsx` lines 238-432, specifically the browse-mode branch at lines 272-293.

```typescript
// Source: AddRepoCreateStep.tsx lines 272-293 (Phase 1 precedent)

// When browsing === true, renders the browser full-content with header swap:
if (browsing && browseFn && onCancelBrowse) {
  return (
    <>
      <DialogHeader>
        <DialogTitle>Browse remote filesystem</DialogTitle>
        <DialogDescription>
          Navigate to a directory and click Select to choose it.
        </DialogDescription>
      </DialogHeader>
      <RemoteFileBrowser
        targetId="runtime"
        initialPath="~"          // D-04: always ~ for AddServerStep (differs from CreateStep which uses createParent || '~')
        browseFn={browseFn}
        onSelect={(path) => {
          onServerPathChange(path)
          onCancelBrowse()
        }}
        onCancel={onCancelBrowse}
      />
    </>
  )
}
```

The form-mode branch renders the `DialogHeader`, a `space-y-1` field group with `label` + `flex gap-2` row (`Input h-11 font-mono flex-1` + `Button variant="outline" size="sm" h-11 px-3 shrink-0`), the `grid grid-cols-2 gap-2` action buttons, and the two text links — all sourced verbatim from `AddRepoDialog.tsx` lines 780-848.

### Pattern 2: AddServerStep prop type

```typescript
// Source: CreateStepProps at AddRepoCreateStep.tsx lines 217-236 (adapted)
type AddServerStepProps = {
  serverPath: string
  isAddingServerPath: boolean
  browsing?: boolean
  onBrowse?: () => void
  onCancelBrowse?: () => void
  browseFn?: (args: { targetId: string; dirPath: string }) => Promise<{
    resolvedPath: string
    entries: DirEntry[]
  }>
  onServerPathChange: (value: string) => void
  onAddGit: () => void
  onAddFolder: () => void
  onGoToClone: () => void
  onGoToCreate: () => void
}
```

### Pattern 3: Wiring in AddRepoDialog.tsx (mirrors CreateStep wiring at lines 1040-1065)

```typescript
// Source: AddRepoDialog.tsx lines 1040-1065 (CreateStep wiring precedent)
step === 'add' && isRuntimeEnvironmentActive ? (
  <AddServerStep
    serverPath={serverPath}
    isAddingServerPath={isAddingServerPath}
    browsing={browsing}
    onBrowse={() => setBrowsing(true)}
    onCancelBrowse={() => setBrowsing(false)}
    browseFn={browseRemoteFn}
    onServerPathChange={setServerPath}
    onAddGit={() => void handleAddServerPath('git')}
    onAddFolder={() => void handleAddServerPath('folder')}
    onGoToClone={() => { setCloneError(null); setStep('clone') }}
    onGoToCreate={() => { setCreateError(null); setStep('create') }}
  />
) : step === 'add' ? (
  // ... existing local add step JSX unchanged
```

### Anti-Patterns to Avoid

- **Sharing `browsing` without step-gating:** If `AddServerStep` renders its `RemoteFileBrowser` without checking that the parent dialog is on the `add` step, it will react to the same `browsing` flag that `CreateStep` uses when `step === 'create'`. The guard is structural — `AddServerStep` is only rendered when `step === 'add' && isRuntimeEnvironmentActive`, so the conditional render in `AddRepoDialog` already provides the gate. No additional runtime check inside `AddServerStep` is required.

- **Reusing `serverPath` as `initialPath`:** D-04 is explicit — always pass `'~'`, not `serverPath`. Unlike `CreateStep` which uses `createParent || '~'`, the add-step always starts from home.

- **Putting AddServerStep in AddRepoCreateStep.tsx:** That file is already 432 lines. Adding ~60-80 more lines would push the oxlint-counted total past the 400-line TSX limit. Use a separate `AddRepoServerStep.tsx`.

- **Modifying `browseRemoteFn` or `useCreateRepo`:** These are consumed unchanged. The hook already exposes exactly what AddServerStep needs.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Remote directory listing | Custom `callRuntimeRpc` call in AddServerStep | `browseRemoteFn` from `useCreateRepo`, already in `AddRepoDialog` | Phase 1 already solved the SSH-target-vs-runtime-WebSocket gap; `browseRemoteFn` handles env lookup and error propagation |
| File browser UI | Any custom tree/list component | `RemoteFileBrowser` with `browseFn` prop | Production-tested; handles path mode, debounce, cache, keyboard, cancel, symlinks, error states |
| Browse flag reset on navigation | Custom effect watching `step` changes | Structural: `AddServerStep` is only rendered when `step === 'add'`; when user navigates away the component unmounts; `resetState()` in `handleBack` calls `resetCreateState()` which calls `setBrowsing(false)` | Flag reset is already handled by existing reset semantics |

**Key insight:** Every piece of custom infrastructure this phase needs was purpose-built in Phase 1. The implementation is extracting existing code into a component shape, not inventing new logic.

---

## Runtime State Inventory

Not applicable — this is a greenfield component extraction with no renames or data migrations.

---

## Common Pitfalls

### Pitfall 1: `browsing` flag collision when both steps are in scope

**What goes wrong:** If `AddServerStep` is somehow rendered while `step === 'create'` is active (impossible with current conditional structure, but easy to break during refactor), both CreateStep and AddServerStep would react to the same `browsing` flag simultaneously.

**Why it happens:** `browsing` and `setBrowsing` come from `useCreateRepo`, which is instantiated once in `AddRepoDialog`. There is one flag for both consumers.

**How to avoid:** The ternary `step === 'add' && isRuntimeEnvironmentActive ? <AddServerStep ...> : step === 'create' ? <CreateStep ...>` structure ensures mutual exclusion. Do not lift `browsing` into AddServerStep's local state — keep it in the parent as Phase 1 did.

**Warning signs:** If the file browser appears while in `create` step, the flag is leaking across steps.

### Pitfall 2: `resetState()` not resetting `browsing` when leaving the add step

**What goes wrong:** User clicks Browse on the add step, then clicks Back (which calls `handleBack` → `resetState()`). If `browsing` is not reset, the next time they enter create step it opens in browse mode.

**Why it happens:** Would only occur if `browsing` were local to `AddServerStep` rather than owned by the parent.

**How to avoid:** Keep `browsing`/`setBrowsing` from `useCreateRepo` as the source of truth (passed as props). `resetCreateState()` (called by `resetState()`) already calls `setBrowsing(false)` — verified at `AddRepoCreateStep.tsx:53`.

**Warning signs:** Stale browse mode after navigating back and re-entering a step.

### Pitfall 3: `AddRepoDialog.tsx` conditional structure broken by extraction

**What goes wrong:** The inline JSX at `step === 'add' && isRuntimeEnvironmentActive` contains two navigation callbacks (`setStep('clone')`, `setStep('create')`) and clears sibling state (`setCloneError(null)`, `setCreateError(null)`). If these are not passed as props to `AddServerStep`, the links stop working.

**Why it happens:** The inline closures have direct access to `AddRepoDialog` state. Extracting to a component requires explicitly threading those callbacks through props.

**How to avoid:** Map each inline action to a named prop (`onGoToClone`, `onGoToCreate`) and wire them in the parent. The `CreateStep` wiring at lines 1040-1065 is the model.

**Warning signs:** "Clone into server path" and "Create on server" links becoming no-ops after extraction.

### Pitfall 4: `AddRepoServerStep.tsx` hitting the 400-line TSX oxlint limit

**What goes wrong:** The extracted component including prop type, browse-mode branch, and form-mode branch will be roughly 80-100 lines. If a developer adds the component to an existing file that is already near 400 lines, oxlint fails.

**Why it happens:** `.oxlintrc.json` enforces `max-lines: 400` for `.tsx` files (skipping blank lines and comments).

**How to avoid:** New file `AddRepoServerStep.tsx`. The extracted content is ~80-100 lines; the file will be well within limits.

**Warning signs:** `oxlint` error `max-lines` on `AddRepoCreateStep.tsx` if mistakenly added there (currently 388 counted lines, only ~12 lines of headroom).

### Pitfall 5: `isAddingServerPath` not disabling the Browse button

**What goes wrong:** Browse button remains enabled while a server-path add is in flight. The UI specification (UI-SPEC.md) lists `isAddingServerPath === true` as a disabled condition for the Browse button.

**Why it happens:** Easy to copy the `isCreating` disable check from CreateStep without noticing the equivalent in the add step is `isAddingServerPath`.

**How to avoid:** Pass `isAddingServerPath` as a prop to `AddServerStep` and use it in the Browse button's `disabled` condition: `disabled={isAddingServerPath || !onBrowse}`.

---

## Code Examples

### Verified: `browseRemoteFn` signature (source: AddRepoCreateStep.tsx lines 181-194)

```typescript
// Source: AddRepoCreateStep.tsx lines 181-194 [VERIFIED: direct file read]
const browseRemoteFn = useCallback(
  async (args: { targetId: string; dirPath: string }) => {
    const envId = useAppStore.getState().settings?.activeRuntimeEnvironmentId
    if (!envId) {
      throw new Error('No runtime environment active')
    }
    return callRuntimeRpc<{ resolvedPath: string; entries: DirEntry[] }>(
      { kind: 'environment', environmentId: envId },
      'fs.browseDir',
      { dirPath: args.dirPath }
    )
  },
  []
)
```

Note: `targetId` from `RemoteFileBrowser` props is ignored by `browseRemoteFn` — it only uses `dirPath` and reads `environmentId` from the store. The `targetId="runtime"` passed to `RemoteFileBrowser` satisfies the required prop type but the runtime path goes through the WebSocket, not SSH.

### Verified: `fs.browseDir` relay handler return shape (source: fs-handler.ts lines 118-137)

```typescript
// Source: src/relay/fs-handler.ts lines 118-137 [VERIFIED: direct file read]
// Returns: { resolvedPath: string, entries: Array<{ name: string, isDirectory: boolean }> }
private async browseDir(params: Record<string, unknown>) {
  const dirPath = expandTilde(params.dirPath as string)
  const resolvedPath = await realpath(dirPath).catch(() => dirPath)
  // ...
  return { resolvedPath, entries: mapped.sort(...) }
}
```

`expandTilde` handles `~` — the initial path `'~'` required by D-04 is handled correctly by the relay.

### Verified: `CreateStep` browse-mode branch (source: AddRepoCreateStep.tsx lines 272-293)

```typescript
// Source: AddRepoCreateStep.tsx lines 272-293 [VERIFIED: direct file read]
if (browsing && browseFn && onCancelBrowse) {
  return (
    <>
      <DialogHeader>
        <DialogTitle>Browse remote filesystem</DialogTitle>
        <DialogDescription>
          Navigate to a directory and click Select to choose it.
        </DialogDescription>
      </DialogHeader>
      <RemoteFileBrowser
        targetId="runtime"
        initialPath={createParent || '~'}   // AddServerStep uses '~' (D-04), not serverPath
        browseFn={browseFn}
        onSelect={(path) => {
          onParentChange(path)
          onCancelBrowse()
        }}
        onCancel={onCancelBrowse}
      />
    </>
  )
}
```

### Verified: Browse button in CreateStep (source: AddRepoCreateStep.tsx lines 374-383)

```tsx
// Source: AddRepoCreateStep.tsx lines 374-383 [VERIFIED: direct file read]
<Button
  variant="outline"
  size="sm"
  className="h-11 px-3 shrink-0"
  onClick={onBrowse}
  disabled={isCreating || !onBrowse}
  aria-label="Browse remote filesystem"
>
  <FolderOpen className="size-4" />
</Button>
```

For AddServerStep: replace `isCreating` with `isAddingServerPath`.

### Verified: resetCreateState resets browsing flag (source: AddRepoCreateStep.tsx lines 46-54)

```typescript
// Source: AddRepoCreateStep.tsx lines 46-54 [VERIFIED: direct file read]
const resetCreateState = useCallback(() => {
  createGenRef.current++
  setCreateName('')
  setCreateParent('')
  setCreateKind('git')
  setCreateError(null)
  setIsCreating(false)
  setBrowsing(false)   // browsing is reset here — covers handleBack() path
}, [])
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `RemoteFileBrowser` only accepted SSH `targetId` | `RemoteFileBrowser` accepts optional `browseFn` prop; falls back to `window.api.ssh.browseDir` if absent | Phase 1 (2026-05-28) | AddServerStep can pass `browseRemoteFn` directly — no SSH target needed for runtime environments |
| Inline "Add a server project" JSX in AddRepoDialog | Extracted to `AddServerStep` component (this phase) | Phase 2 (this work) | Browsing flag isolation; file stays under line limit |

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `AddRepoDialog.tsx` has `/* eslint-disable max-lines */` at line 1, so adding ~20 wiring lines won't cause a lint failure | Architecture Patterns | Low — verified by direct file read; line 1 of AddRepoDialog.tsx is exactly this comment |
| A2 | `resetState()` in AddRepoDialog calls `resetCreateState()` which calls `setBrowsing(false)`, so the `browsing` flag is already reset on every Back/close | Common Pitfalls | Low — verified in AddRepoCreateStep.tsx:46-54 and AddRepoDialog.tsx:238-262 |

**Both assumptions are sourced from direct file reads; tagging A1/A2 as low-risk confirmations rather than unknowns.**

---

## Open Questions

None. All integration points are verified from source.

---

## Environment Availability

Step 2.6: SKIPPED — no external tools, services, or CLIs required. This phase modifies existing renderer TypeScript/React source only.

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest |
| Config file | `config/vitest.config.ts` |
| Quick run command | `pnpm test -- --reporter=verbose src/renderer/src/components/sidebar/remote-file-browser-helpers.test.ts` |
| Full suite command | `pnpm test` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| ADD-01 | Browse button renders next to Server path input | manual-only | N/A | N/A |
| ADD-02 | RemoteFileBrowser renders inline on Browse click | manual-only | N/A | N/A |
| ADD-03 | User can navigate and select folder | manual-only | N/A | N/A |
| ADD-04 | Selected path auto-fills serverPath | manual-only | N/A | N/A |
| ADD-05 | Cancel returns to form with serverPath unchanged | manual-only | N/A | N/A |
| ADD-06 | Manual input fallback available | manual-only | N/A | N/A |
| TARGET-02 | browseRemoteFn routes to correct runtime environment | unit (existing helper) | `pnpm test -- src/renderer/src/components/sidebar/remote-file-browser-helpers.test.ts` | ✅ |

**Justification for manual-only:** AddRepoDialog is an Electron modal component with deep IPC dependencies (`window.api.repos`, `window.api.ssh`, store subscriptions). No existing React Testing Library setup in the sidebar test suite; all current sidebar tests are either pure TS unit tests or targeted `.test.tsx` files for isolated sub-components. The browse flow's correctness is best verified by running the app and exercising the dialog.

### Sampling Rate

- **Per task commit:** `pnpm test -- src/renderer/src/components/sidebar/remote-file-browser-helpers.test.ts` (existing helpers unchanged — confirms no regressions)
- **Per wave merge:** `pnpm test`
- **Phase gate:** Full suite green + manual smoke of Browse button in the dialog before `/gsd:verify-work`

### Wave 0 Gaps

None — no new test files need to be created. The helpers test already covers the `DirEntry`/`BrowseFn` types that `AddServerStep` will use.

---

## Security Domain

This phase adds no new authentication, no new IPC surface, and no new data persistence. The `fs.browseDir` RPC is already registered and audited (Phase 1). No new ASVS categories apply beyond what Phase 1 established.

---

## Sources

### Primary (HIGH confidence)

- `src/renderer/src/components/sidebar/AddRepoCreateStep.tsx` — Complete source read; CreateStepProps, CreateStep browse branch, useCreateRepo hook, browseRemoteFn, resetCreateState
- `src/renderer/src/components/sidebar/AddRepoDialog.tsx` — Complete source read; step routing, serverPath state, handleAddServerPath, browsing destructure at lines 163-165, CreateStep wiring at lines 1040-1065, add-step inline JSX at lines 780-848
- `src/renderer/src/components/sidebar/AddRepoSteps.tsx` — Complete source read; useRemoteRepo, RemoteStep browse pattern (local `browsing` useState, confirms step-scoped browsing flag approach)
- `src/renderer/src/components/sidebar/RemoteFileBrowser.tsx` — Complete source read; props including `browseFn?: BrowseFn`; fetchListing implementation; `initialPath` behavior
- `src/relay/fs-handler.ts` — Complete source read; `browseDir` handler (lines 118-137); `expandTilde` confirms `~` is handled
- `.planning/phases/01-createstep-remote-browsing/01-SUMMARY.md` — Phase 1 execution summary; no gotchas recorded; all 3 plans completed cleanly
- `.oxlintrc.json` — `max-lines: 400` for `.tsx` (lines 68-71); `max-lines: 300` for `.ts`

### Secondary (MEDIUM confidence)

- `.planning/phases/02-add-server-project-remote-browsing/02-CONTEXT.md` — User decisions and locked choices
- `.planning/phases/02-add-server-project-remote-browsing/02-UI-SPEC.md` — UI contract including exact class names and copywriting

---

## Metadata

**Confidence breakdown:**

- Standard stack: HIGH — no new packages; all assets verified by direct source read
- Architecture: HIGH — exact wiring pattern verified in AddRepoDialog.tsx lines 1040-1065 and AddRepoCreateStep.tsx lines 272-293
- Pitfalls: HIGH — derived from direct source reading of reset semantics, flag ownership, and line-count constraints

**Research date:** 2026-05-30
**Valid until:** Stable — only invalidated by changes to AddRepoDialog.tsx, AddRepoCreateStep.tsx, or RemoteFileBrowser.tsx
