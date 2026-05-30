---
phase: 02-add-server-project-remote-browsing
reviewed: 2026-05-30T00:00:00Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - src/renderer/src/components/sidebar/AddRepoServerStep.tsx
  - src/renderer/src/components/sidebar/AddRepoDialog.tsx
findings:
  critical: 0
  warning: 2
  info: 2
  total: 4
status: issues_found
---

# Phase 2: Code Review Report

**Reviewed:** 2026-05-30
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

This phase extracted the inline "Add a server project" JSX from `AddRepoDialog.tsx` into a
new presentational `AddServerStep` component (`AddRepoServerStep.tsx`) and added an inline
Browse affordance that mounts `RemoteFileBrowser` at `initialPath="~"`, reusing the Phase 1
remote-browse plumbing (`browseRemoteFn`, the shared `browsing` flag from `useCreateRepo`).

I traced the prop wiring, the deliberate `initialPath="~"` divergence, the local-add branch,
`handleAddServerPath`, and the shared browse-flag lifecycle. Core wiring is correct and the
implementation matches the `02-PATTERNS.md` / `02-UI-SPEC.md` contracts. The deliberate
`initialPath="~"` divergence is documented (D-04) and correct. No correctness or security
BLOCKERs were found.

The findings below concern a shared-state coupling risk between `AddServerStep` and
`CreateStep` that both consume the *same* `browsing` flag, plus dead defensive conditions and
a duplicated browse-mode branch worth noting for maintenance.

## Narrative Findings (AI reviewer)

## Warnings

### WR-01: `browsing` flag is shared across two unrelated steps via a single `useCreateRepo` hook

**File:** `src/renderer/src/components/sidebar/AddRepoDialog.tsx:158-174, 785-788, 999-1002`
**Issue:** The single `browsing` / `setBrowsing` pair returned by `useCreateRepo` is wired into
BOTH `AddServerStep` (step `add`, lines 785-788) and `CreateStep` (step `create`, lines
999-1002). The flag is semantically "is the create step's remote browser open," but it now
also drives the add step's browser. The two steps are mutually exclusive at render time, so
today there is no visible bug — but this couples two components to one boolean whose name and
owning hook (`useCreateRepo`) describe only one of them.

The latent hazard: `browsing` is only reset to `false` by (a) the browser's Cancel/Select
handlers and (b) `resetCreateState()` (called from `resetState`). Step transitions that do NOT
go through `resetState` do not clear it. The `add` step's secondary links
(`onGoToClone` → `setStep('clone')`, `onGoToCreate` → `setStep('create')`, lines 792-799) set
the step WITHOUT clearing `browsing`. These links are currently unreachable while
`browsing===true` (the browse view replaces the whole step body, hiding the links), so the bug
is masked. But any future change that renders a step-switching control while the browser is
open — or that opens the browser then programmatically changes step — would carry a stale
`browsing===true` straight into the next step's render and pop its browser open unexpectedly.

**Fix:** Make the coupling explicit and self-healing. Either (a) give `AddServerStep` its own
local `browsing` state instead of borrowing the create step's, or (b) reset `browsing` on every
step transition out of `add`/`create`. Minimal version of (b):
```tsx
onGoToClone={() => {
  setBrowsing(false) // Why: don't carry the add-step browser flag into clone.
  setCloneError(null)
  setStep('clone')
}}
onGoToCreate={() => {
  setBrowsing(false)
  setCreateError(null)
  setStep('create')
}}
```
Preferred long-term: lift `browsing` out of `useCreateRepo` into its own
`useRemoteBrowseToggle()` (or local `useState` per step) so its name and ownership match its
actual scope.

### WR-02: Duplicated browse-mode branch across `AddServerStep` and `CreateStep` can drift

**File:** `src/renderer/src/components/sidebar/AddRepoServerStep.tsx:39-61` (and
`src/renderer/src/components/sidebar/AddRepoCreateStep.tsx:272-293`)
**Issue:** The entire browse-mode branch — the `if (browsing && browseFn && onCancelBrowse)`
guard, the `<DialogHeader>` with the identical "Browse remote filesystem" title/description,
and the `<RemoteFileBrowser targetId="runtime" ... onSelect={(path) => { setX(path);
onCancelBrowse() }} />` block — is copy-pasted verbatim into both step components. The ONLY
intended difference is `initialPath` (`"~"` here vs `createParent || '~'` in CreateStep) and
the setter called in `onSelect`. Verbatim duplication of a multi-line JSX block invites silent
divergence: a future a11y/copy/prop fix to one branch will not reach the other, and the
deliberate `initialPath` divergence (D-04) becomes harder to defend when the surrounding code
is identical-but-not.

**Fix:** Extract a small shared `RemoteBrowsePanel` presentational component that owns the
header + `RemoteFileBrowser` and takes `initialPath`, `browseFn`, `onSelect`, `onCancel` as
props. Both steps then render `<RemoteBrowsePanel initialPath="~" .../>` /
`initialPath={createParent || '~'}`, making the D-04 divergence the single visible difference.

## Info

### IN-01: Dead defensive condition `!onBrowse` in Browse button `disabled`

**File:** `src/renderer/src/components/sidebar/AddRepoServerStep.tsx:96`
**Issue:** `disabled={isAddingServerPath || !onBrowse}` — `onBrowse` is always provided by the
sole caller (`AddRepoDialog.tsx:786`, `() => setBrowsing(true)`), so the `!onBrowse` arm is
permanently false and the button is never disabled on that account. It mirrors the
`PATTERNS.md` "adapted" rule, but it is dead in practice. If `onBrowse` is truly optional, the
button should arguably not render at all when absent (an always-disabled icon button is a
confusing affordance); if it is always present, the prop should be required (`onBrowse: () =>
void`) and the condition dropped.
**Fix:** Make `onBrowse` required in `AddServerStepProps` and simplify to
`disabled={isAddingServerPath}`, OR conditionally render the Browse button only when `onBrowse`
is defined.

### IN-02: Browse-mode guard silently falls through when `browseFn`/`onCancelBrowse` are absent

**File:** `src/renderer/src/components/sidebar/AddRepoServerStep.tsx:39`
**Issue:** `if (browsing && browseFn && onCancelBrowse)` — if `browsing===true` but either
`browseFn` or `onCancelBrowse` is undefined, the component silently renders the normal form
instead of the browser, with no warning. Today the caller always passes all three, so this is
inert, but a future caller that sets `browsing` without supplying the fns would see the browser
"not open" with no diagnostic. (Same shape as the existing CreateStep guard, so this is a
pattern-level note, not a regression.)
**Fix:** Either tighten the prop types so the trio is structurally inseparable (a single
optional `browse?: { fn; onCancel }` object), or leave as-is and document that all three move
together. No action required if the prop contract is considered stable.

---

_Reviewed: 2026-05-30_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
