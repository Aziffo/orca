---
phase: 02-add-server-project-remote-browsing
plan: "01"
subsystem: sidebar/add-repo-dialog
tags: [ui, browse, remote-filesystem, presentational-component]
dependency_graph:
  requires: [Phase 1 remote-browse infrastructure (browseRemoteFn, RemoteFileBrowser, browsing flag)]
  provides: [AddServerStep component, FolderOpen Browse button in add-server-project flow]
  affects: [AddRepoDialog.tsx step=add && isRuntimeEnvironmentActive branch]
tech_stack:
  added: []
  patterns: [presentational-component-extraction, inline-JSX-to-component]
key_files:
  created:
    - src/renderer/src/components/sidebar/AddRepoServerStep.tsx
  modified:
    - src/renderer/src/components/sidebar/AddRepoDialog.tsx
decisions:
  - "D-04 enforced: initialPath=\"~\" literal in AddServerStep — does NOT use serverPath || '~' (deliberate divergence from CreateStep)"
  - "Browse props passed unconditionally in AddRepoDialog because the branch already guards isRuntimeEnvironmentActive"
  - "No store/toast/hook imports in AddServerStep — purely presentational following the CreateStep pattern"
metrics:
  duration: "~15 minutes"
  completed: "2026-05-30"
  tasks_completed: 2
  tasks_total: 3
  files_changed: 2
---

# Phase 02 Plan 01: Create AddRepoServerStep and Wire Browse Flow Summary

Extracted the inline "Add a server project" JSX from AddRepoDialog.tsx into a new presentational AddServerStep component that adds a FolderOpen Browse button opening RemoteFileBrowser inline, then wired it back into the dialog. Closes ADD-01..ADD-06 and TARGET-02 using the Phase 1 remote-browse infrastructure with zero new backend, RPC, or hook changes.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Create AddRepoServerStep.tsx | 732bc78d | src/renderer/src/components/sidebar/AddRepoServerStep.tsx (created) |
| 2 | Wire AddServerStep into AddRepoDialog.tsx | b70471c8 | src/renderer/src/components/sidebar/AddRepoDialog.tsx (modified) |
| 3 | Manual smoke of Browse flow | deferred (human-verify) | — |

## Deviations from Plan

None - plan executed exactly as written.

## Verification Results

- `pnpm typecheck` exits 0.
- `pnpm exec oxlint AddRepoServerStep.tsx` reports 0 warnings, 0 errors.
- `pnpm test -- remote-file-browser-helpers.test.ts` passes (file in 1017 passed; 6 pre-existing unrelated failures in pty-shell/attribution/tab-bar tests).
- `grep -q 'export function AddServerStep'` passes.
- `grep -q 'initialPath="~"'` passes.
- `grep -q 'aria-label="Browse remote filesystem"'` passes.
- `grep -q 'disabled={isAddingServerPath || !onBrowse}'` passes.

## Human Verification (Task 3 — Deferred to End-of-Phase)

**Type:** checkpoint:human-verify  
**Gate:** blocking  

**What was built:**  
A FolderOpen Browse button added to the "Add a server project" step inside AddRepoDialog. Clicking Browse swaps dialog content to RemoteFileBrowser (header: "Browse remote filesystem"), always opening at home directory `~`. Selecting a folder writes the resolved absolute path into Server path and returns to the form. Cancel preserves prior input. Add Git Project / Open as Folder and the Clone/Create links are unchanged.

**Verification steps (manual smoke):**

1. Run `pnpm dev` and connect to a runtime environment with remote browse capability.
2. Open the Add-repo dialog and go to "Add a server project". Confirm a FolderOpen outline icon button sits in a flex row to the right of the Server path input (ADD-01).
3. Click Browse. Confirm the dialog content swaps to RemoteFileBrowser and the header reads "Browse remote filesystem" (ADD-02). Confirm it opened at the home directory `~`, not at any path you typed (D-04).
4. Navigate from `~`, select a folder. Confirm the form returns and Server path shows the resolved absolute path (ADD-03, ADD-04).
5. Type a path, click Browse, then Cancel. Confirm your typed Server path value is intact (ADD-05).
6. Type a path manually without Browse and confirm Add Git Project / Open as Folder still work (ADD-06).
7. With no runtime browse capability / no SSH connection, confirm the Browse button is disabled.
8. Click Browse, then Back, then re-enter the create step — confirm it does NOT open in browse mode (stale-flag check).

**Resume signal:** Type "approved" or describe any issues (e.g. Browse opens at wrong path, links became no-ops, stale browse view).

## Threat Flags

None — no new network endpoints, auth paths, file access patterns, or schema changes introduced. This phase only adds a second UI caller of the unchanged Phase 1 `fs.browseDir` relay handler.

## Self-Check: PASSED

- AddRepoServerStep.tsx: FOUND
- AddRepoDialog.tsx: FOUND
- Commit 732bc78d (Task 1): FOUND
- Commit b70471c8 (Task 2): FOUND
