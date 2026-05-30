---
status: partial
phase: 02-add-server-project-remote-browsing
source: [02-VERIFICATION.md]
started: 2026-05-30T13:55:57Z
updated: 2026-05-30T13:55:57Z
---

## Current Test

[awaiting human testing]

## Tests

### 1. Browse button visible in flex row (ADD-01)
expected: With a runtime environment active, the "Add a server project" step shows a FolderOpen outline Browse button in a flex row to the right of the Server path input.
result: [pending]

### 2. Clicking Browse swaps to RemoteFileBrowser (ADD-02)
expected: Clicking Browse swaps the dialog content to RemoteFileBrowser; the header reads "Browse remote filesystem".
result: [pending]

### 3. Opens at home (~) not at typed path (D-04)
expected: Type a path into Server path first, then click Browse; the browser opens at the home directory `~`, ignoring the typed value.
result: [pending]

### 4. Select writes resolved path and returns to form (ADD-03, ADD-04)
expected: Navigating from `~` and selecting a folder returns to the form with Server path showing the resolved absolute path.
result: [pending]

### 5. Cancel preserves prior typed path (ADD-05)
expected: Type a path, click Browse, then Cancel; the previously typed Server path value remains intact.
result: [pending]

### 6. Manual input still works (ADD-06)
expected: Typing a path manually without using Browse still enables Add Git Project / Open as Folder.
result: [pending]

### 7. Action buttons work with browsed paths (SC-6)
expected: Add Git Project and Open as Folder operate correctly on a browsed path, unchanged from before.
result: [pending]

### 8. Browse button absent when runtime inactive
expected: With no runtime environment active, the local-add branch renders (no AddServerStep); no Browse button appears.
result: [pending]

### 9. Stale browse flag does not persist on Back (WR-01 regression)
expected: Click Browse, then Back, then re-enter — the step does NOT open in stale browse mode. (Back routes through resetState → resetCreateState which calls setBrowsing(false); confirm at runtime.)
result: [pending]

## Summary

total: 9
passed: 0
issues: 0
pending: 9
skipped: 0
blocked: 0

## Gaps
