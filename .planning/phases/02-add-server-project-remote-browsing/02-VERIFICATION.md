---
phase: 02-add-server-project-remote-browsing
verified: 2026-05-30T16:00:00Z
status: human_needed
score: 7/7
overrides_applied: 0
human_verification:
  - test: "Verify FolderOpen Browse button is visible in a flex row right of Server path input (ADD-01)"
    expected: "A FolderOpen outline icon button appears to the right of the Server path Input inside a flex gap-2 row, visible when a runtime environment is active"
    why_human: "Electron modal layout; no RTL harness for this dialog step"
  - test: "Clicking Browse swaps dialog content to RemoteFileBrowser with header 'Browse remote filesystem' (ADD-02)"
    expected: "Dialog body is replaced by the remote file browser UI with title 'Browse remote filesystem' and description 'Navigate to a directory and click Select to choose it.'"
    why_human: "Requires live Electron app with active SSH/runtime connection to trigger the browsing=true branch"
  - test: "RemoteFileBrowser opens at home directory ~ regardless of what is typed in Server path (D-04)"
    expected: "The file browser starts at the home directory, not at any path entered in the Server path field"
    why_human: "Requires live app — initialPath='~' is a prop; actual navigation behavior depends on the relay handler"
  - test: "Selecting a folder writes resolved absolute path into Server path and returns to form (ADD-03, ADD-04)"
    expected: "After clicking Select on a folder, the dialog returns to the Add-a-server-project form with Server path showing the selected absolute path"
    why_human: "Requires live SSH-connected runtime; RemoteFileBrowser onSelect fires the relay RPC response"
  - test: "Clicking Cancel returns to the form with prior Server path value intact (ADD-05)"
    expected: "Type a path, click Browse, click Cancel — the previously typed path is still in the Server path field"
    why_human: "Requires live Electron app; state preservation verified via interaction not static analysis"
  - test: "Manual text input into Server path works as fallback (ADD-06)"
    expected: "User can type a path directly into Server path and then click Add Git Project or Open as Folder without using Browse"
    why_human: "Interaction-level check; requires running app"
  - test: "Add Git Project and Open as Folder buttons work with browsed paths (SC-6)"
    expected: "After selecting a path via Browse, both action buttons are enabled (serverPath.trim() truthy) and trigger the correct flow"
    why_human: "Requires runtime connection and end-to-end flow to confirm handleAddServerPath receives the browsed path"
  - test: "Browse button is disabled when no runtime browse capability / no SSH connection"
    expected: "Without an active runtime environment, the step renders the local-add branch (not AddServerStep), so the Browse button is never shown; within AddServerStep, onBrowse guard covers the disabled state"
    why_human: "Requires testing both runtime-active and runtime-inactive states in the running app"
  - test: "Click Browse, then Back, then re-enter the create step — confirms stale browsing flag is not carried (Pitfall 2 / WR-01)"
    expected: "After going Browse -> Back -> re-enter 'add' step, the form renders normally (not in browse mode)"
    why_human: "browsing flag reset behavior depends on resetCreateState() being called; requires interaction trace in running app"
---

# Phase 02: Add Server Project Remote Browsing — Verification Report

**Phase Goal:** Users can browse and select remote folders when adding an existing server project.
**Verified:** 2026-05-30T16:00:00Z
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | When a runtime environment is active, the Add-a-server-project step shows a FolderOpen Browse button in a flex row right of the Server path input | VERIFIED | `AddRepoServerStep.tsx` line 91-101: `<Button variant="outline" ... aria-label="Browse remote filesystem"><FolderOpen className="size-4" /></Button>` inside a `<div className="flex gap-2">` at line 80. Input has `flex-1`, button has `shrink-0`. Wired into `step === 'add' && isRuntimeEnvironmentActive` branch in `AddRepoDialog.tsx` line 781. |
| 2 | Clicking Browse swaps the dialog content to RemoteFileBrowser with the header "Browse remote filesystem" | VERIFIED (code contract) | `AddRepoServerStep.tsx` lines 39-61: early-return branch `if (browsing && browseFn && onCancelBrowse)` renders `<DialogHeader><DialogTitle>Browse remote filesystem</DialogTitle>...` followed by `<RemoteFileBrowser>`. `onBrowse={() => setBrowsing(true)}` is wired unconditionally at `AddRepoDialog.tsx` line 786. Interaction requires human smoke test. |
| 3 | The remote browser opens at the home directory (~) regardless of what is typed in Server path | VERIFIED (code contract) | `AddRepoServerStep.tsx` line 51: `initialPath="~"` — literal string, not `serverPath \|\| '~'`. D-04 comment present on that line: `// D-04: always open at ~ regardless of what serverPath contains`. |
| 4 | Selecting a folder writes the resolved absolute path into Server path and returns to the form | VERIFIED (code contract) | `AddRepoServerStep.tsx` lines 53-56: `onSelect={(path) => { onServerPathChange(path); onCancelBrowse() }}`. `onServerPathChange` is wired to `setServerPath` in dialog (line 789), `onCancelBrowse` to `() => setBrowsing(false)` (line 787). End-to-end behavior requires human smoke test. |
| 5 | Clicking Cancel returns to the form with the prior Server path value intact | VERIFIED (code contract) | `AddRepoServerStep.tsx` line 57: `onCancel={onCancelBrowse}`. Cancel calls only `setBrowsing(false)` — no `setServerPath` call, so prior input is preserved by omission. Human smoke required to confirm. |
| 6 | Manual text input into Server path still works as a fallback | VERIFIED | `AddRepoServerStep.tsx` lines 81-90: Input renders unconditionally in form-mode with `onChange={(event) => onServerPathChange(event.target.value)}`. Browse-mode early-return is only triggered when `browsing && browseFn && onCancelBrowse`. Form-mode Input is always present when browsing is false. |
| 7 | The Add Git Project and Open as Folder buttons remain unchanged and work with browsed paths | VERIFIED (code contract) | `AddRepoServerStep.tsx` lines 103-119: both buttons wired to `onAddGit` / `onAddFolder`. In dialog: `onAddGit={() => void handleAddServerPath('git')}`, `onAddFolder={() => void handleAddServerPath('folder')}` — `handleAddServerPath` is the original unchanged function (line 439 of dialog, confirmed grep). Buttons `disabled={!serverPath.trim() \|\| isAddingServerPath}` so they enable once serverPath is set. |

**Score:** 7/7 truths verified at code-contract level. Runtime behavior (truths 2, 4, 5, and usability of 7) require human smoke test — see Human Verification section.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/renderer/src/components/sidebar/AddRepoServerStep.tsx` | AddServerStep presentational component + AddServerStepProps type, exports `AddServerStep`, contains `initialPath="~"` | VERIFIED | File exists (139 lines), exports `export function AddServerStep`, `initialPath="~"` present at line 51, no store/hook imports. |
| `src/renderer/src/components/sidebar/AddRepoDialog.tsx` | AddServerStep wired into `step==='add' && isRuntimeEnvironmentActive` branch | VERIFIED | Line 19: `import { AddServerStep } from './AddRepoServerStep'`. Lines 781-800: `{step === 'add' && isRuntimeEnvironmentActive ? (<AddServerStep .../>`. Browse props passed unconditionally (no `isRuntimeEnvironmentActive ? ... : undefined` ternary on browse props). |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `AddRepoDialog.tsx` | `AddRepoServerStep.tsx` | `import { AddServerStep } from './AddRepoServerStep'` | WIRED | Line 19 of dialog; `<AddServerStep` rendered at line 782 |
| `AddRepoServerStep.tsx` | `RemoteFileBrowser` | `browseFn` prop + `onSelect` writing `serverPath` | WIRED | `RemoteFileBrowser` imported and rendered at lines 6, 48-59; `onSelect` calls `onServerPathChange(path); onCancelBrowse()` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|-------------------|--------|
| `AddRepoServerStep.tsx` | `serverPath` | `setServerPath` in `AddRepoDialog.tsx`, fed by `onServerPathChange` from `RemoteFileBrowser.onSelect` or manual Input | Yes — relay RPC `fs.browseDir` returns resolved path; `browseRemoteFn` in `AddRepoCreateStep.tsx` line 183 reads `activeRuntimeEnvironmentId` from store | FLOWING |
| `AddRepoServerStep.tsx` | `browsing` | `setBrowsing` in `AddRepoDialog.tsx`, from `useCreateRepo` hook | Yes — `setBrowsing(true)` on Browse click, `setBrowsing(false)` on Select/Cancel | FLOWING |

### Behavioral Spot-Checks

Static-only verification. Phase produces Electron modal UI with no HTTP endpoints or CLI entry points. Spot-checks requiring a live renderer are routed to human verification.

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| `AddServerStep` export exists | `grep 'export function AddServerStep' AddRepoServerStep.tsx` | Found | PASS |
| `initialPath="~"` literal present | `grep 'initialPath="~"' AddRepoServerStep.tsx` | Found at line 51 | PASS |
| `aria-label="Browse remote filesystem"` present | `grep 'aria-label="Browse remote filesystem"' AddRepoServerStep.tsx` | Found at line 97 | PASS |
| `disabled={isAddingServerPath \|\| !onBrowse}` | `grep 'disabled={isAddingServerPath \|\| !onBrowse}'` | Found at line 96 | PASS |
| No store/hook imports in presentational component | `grep 'store\|useState\|useEffect\|useCallback' AddRepoServerStep.tsx` | 0 matches | PASS |
| AddServerStep import in dialog | `grep "import { AddServerStep } from './AddRepoServerStep'"` | Found at line 19 | PASS |
| `<AddServerStep` used in dialog | `grep '<AddServerStep' AddRepoDialog.tsx` | Found at line 782 | PASS |
| Browse props unconditional (no ternary gate on browse props) | Lines 785-788 of dialog — no `isRuntimeEnvironmentActive ?` before `browsing`, `onBrowse`, etc. | Confirmed | PASS |
| `handleAddServerPath` unchanged | Lines 439+ of dialog — original function body intact | Confirmed | PASS |
| Local-add branch intact | `step === 'add' ?` ternary at line 801 renders local browse-folder grid | Confirmed | PASS |
| `pnpm typecheck` | `pnpm typecheck` | Exit 0 | PASS |
| `pnpm exec oxlint AddRepoServerStep.tsx` | Exit 0, 0 warnings, 0 errors | Confirmed | PASS |
| `remote-file-browser-helpers.test.ts` regression | `vitest run` — 74 tests, 2 files passed | Confirmed (pre-existing 9 failures in unrelated modules) | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| ADD-01 | 02-01-PLAN.md | Browse button next to Server path field | SATISFIED | `AddRepoServerStep.tsx` lines 91-101: FolderOpen button in `flex gap-2` row |
| ADD-02 | 02-01-PLAN.md | Open RemoteFileBrowser inline in Add dialog | SATISFIED (code contract) | Early-return branch lines 39-61; human smoke needed for runtime confirmation |
| ADD-03 | 02-01-PLAN.md | Navigate remote FS and select folder as server project path | SATISFIED (code contract) | `RemoteFileBrowser` wired with `onSelect`; human smoke needed |
| ADD-04 | 02-01-PLAN.md | Selected path auto-fills Server path after selection | SATISFIED (code contract) | `onSelect={(path) => { onServerPathChange(path); onCancelBrowse() }}` |
| ADD-05 | 02-01-PLAN.md | Cancel browsing returns to form with previous state | SATISFIED (code contract) | `onCancel={onCancelBrowse}` — no `setServerPath` call on cancel |
| ADD-06 | 02-01-PLAN.md | Manual path input available as fallback | SATISFIED | Input always rendered in form-mode with `onChange` handler |
| TARGET-02 | 02-01-PLAN.md | RemoteFileBrowser receives correct SSH target ID from active runtime | SATISFIED | `browseFn={browseRemoteFn}` passed unconditionally; `browseRemoteFn` in `AddRepoCreateStep.tsx` line 183 reads `activeRuntimeEnvironmentId` from app store |

All 7 requirement IDs from PLAN frontmatter are accounted for. No orphaned requirements: REQUIREMENTS.md maps ADD-01..06 and TARGET-02 to Phase 2 — all verified above.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `AddRepoServerStep.tsx` | 85 | `placeholder="/home/user/project"` | Info | Legitimate Input placeholder attribute — not a stub |

No TBD, FIXME, XXX, HACK, or unresolved debt markers found in either modified file.

**Code review warnings (from 02-REVIEW.md) — not blockers:**

| Finding | Severity | Disposition |
|---------|----------|-------------|
| WR-01: `browsing` flag shared across AddServerStep and CreateStep via `useCreateRepo`; step-transition links in AddServerStep (`onGoToClone`, `onGoToCreate`) do not clear `browsing` before calling `setStep` | Warning | Latent only — links are unreachable while `browsing===true` (browse view replaces all form content including links). Bug would only manifest if a future change renders step-switching controls while the browser is open. Not a blocker for current behavior. Recommend addressing in a follow-up. |
| WR-02: Browse-mode branch copy-pasted verbatim from CreateStep; divergence between them (only `initialPath` and the setter) is invisible without side-by-side comparison | Warning | Maintenance risk, not a correctness bug. Recommend extracting shared `RemoteBrowsePanel` in a follow-up. |
| IN-01: `!onBrowse` in `disabled={isAddingServerPath \|\| !onBrowse}` is always false because `onBrowse` is always provided | Info | Dead code, harmless. |
| IN-02: Browse-mode guard falls through silently if `browseFn`/`onCancelBrowse` absent | Info | Inert today — caller always provides all three. |

### Human Verification Required

Task 3 from 02-01-PLAN.md is a `checkpoint:human-verify` (blocking gate) deferred to end-of-phase per `human_verify_mode: end-of-phase`. The items below are harvested directly from the plan's `<how-to-verify>` block. These are Electron-modal interactions with no RTL harness (see 02-VALIDATION.md Manual-Only table); the phase is not failed for lack of automated coverage on them — the static code contracts above are verified.

---

### 1. Browse Button Visible (ADD-01)

**Test:** Run `pnpm dev`, connect to a runtime environment, open Add-repo dialog, go to "Add a server project".
**Expected:** A FolderOpen outline icon button sits in a flex row to the right of the Server path input.
**Why human:** Electron modal layout; no RTL harness for this dialog.

### 2. Browse Opens Correct View (ADD-02)

**Test:** Click the Browse button.
**Expected:** Dialog content swaps to RemoteFileBrowser with header "Browse remote filesystem".
**Why human:** Requires live Electron app with active SSH/runtime connection.

### 3. Browse Opens at Home Directory (D-04)

**Test:** Type a path into Server path, then click Browse.
**Expected:** RemoteFileBrowser opens at `~` (home directory), NOT at the typed path.
**Why human:** `initialPath="~"` is a prop — actual navigation behavior depends on the relay handler resolving `~`.

### 4. Select Writes Path and Returns to Form (ADD-03, ADD-04)

**Test:** Navigate from `~`, select a folder.
**Expected:** Form returns and Server path shows the resolved absolute path.
**Why human:** Requires live SSH-connected runtime and relay RPC round-trip.

### 5. Cancel Preserves Prior Input (ADD-05)

**Test:** Type a path, click Browse, then Cancel.
**Expected:** The previously typed path is still in Server path (unchanged).
**Why human:** State preservation confirmed via interaction, not static analysis.

### 6. Manual Input Still Works (ADD-06)

**Test:** Type a path directly into Server path without using Browse, then click Add Git Project or Open as Folder.
**Expected:** Both buttons are enabled and trigger the correct flow.
**Why human:** Requires running app to confirm end-to-end flow.

### 7. Action Buttons Work with Browsed Paths (SC-6 / ADD-03+ADD-04)

**Test:** Browse and select a path, then click Add Git Project or Open as Folder.
**Expected:** Buttons are enabled (path is non-empty) and the add flow proceeds.
**Why human:** Requires runtime connection and end-to-end flow.

### 8. Browse Disabled Without SSH (TARGET-03 precedent)

**Test:** With no runtime environment active (or no SSH connection), attempt to access the Add-a-server-project step.
**Expected:** The step renders the local-add branch (Browse button is not shown at all — `isRuntimeEnvironmentActive` is false, so `AddServerStep` is not rendered). Within AddServerStep, `disabled={isAddingServerPath || !onBrowse}` guards the button if `onBrowse` is absent.
**Why human:** Requires testing both runtime-active and runtime-inactive states in the running app.

### 9. Stale Browse Flag Does Not Persist Across Step Transitions (WR-01 / Pitfall 2)

**Test:** Open Browse, then click Back (triggering `resetState`), then re-enter the "Add a server project" step.
**Expected:** The form renders normally (not in browse mode).
**Why human:** `browsing` flag reset depends on `resetCreateState()` being called via `resetState` on Back. Stale-flag hazard (WR-01) is latent today but should be confirmed by smoke test. The navigation links (`onGoToClone`, `onGoToCreate`) do NOT clear `browsing` — these are unreachable while in browse mode, but the smoke test should confirm `Back` path works correctly.

---

### Gaps Summary

No automated gaps. All 7 must-have truths are verified at code-contract level. All 7 requirement IDs are satisfied by the implementation. No debt markers or blockers found.

Status is `human_needed` because Task 3 (blocking `checkpoint:human-verify`) was deferred to end-of-phase and its 9 smoke steps cannot be validated programmatically — they require a live Electron app connected to a runtime environment.

The code-review warnings (WR-01, WR-02) are maintenance risks, not correctness blockers. They are noted above for follow-up.

---

_Verified: 2026-05-30T16:00:00Z_
_Verifier: Claude (gsd-verifier)_
