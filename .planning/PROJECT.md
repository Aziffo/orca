# Remote Folder Browser for Project Creation

## What This Is

Orca is a multi-process Electron IDE for AI-assisted development. When connected to a remote Orca Server via SSH, users currently must manually type filesystem paths to create or add projects. This feature integrates the existing `RemoteFileBrowser` component into the project creation and addition flows, enabling visual folder browsing on the remote server.

## Core Value

Users connected to a remote Orca Server can browse and select folders from the remote filesystem when creating or adding projects, instead of hardcoding paths.

## Requirements

### Validated

- ✓ Remote file browser component exists and works (`RemoteFileBrowser.tsx`) — existing
- ✓ Remote file browser used in "Open remote project" (RemoteStep) flow — existing
- ✓ Project creation flow works for local environments with native folder picker — existing
- ✓ Project addition flow works for local environments with native folder picker — existing
- ✓ SSH target connection infrastructure is operational — existing

### Active

- [ ] Remote folder browsing in "Start a new project" (CreateStep) when runtime environment is active
- [ ] Remote folder browsing in "Add a server project" (AddRepoDialog add step) when runtime environment is active
- [ ] Seamless fallback to manual path input when browsing is unavailable

### Out of Scope

- Local file browser changes — local flow already works with native picker
- SSH target management — already handled by existing infrastructure
- Remote file editing — only folder selection is needed

## Context

The `RemoteFileBrowser` component (`src/renderer/src/components/sidebar/RemoteFileBrowser.tsx`) already exists and is used in `AddRepoSteps.tsx` RemoteStep. It accepts `targetId`, `initialPath`, `onSelect`, and `onCancel` props. The gap is that:

1. `AddRepoCreateStep.tsx` `handlePickParent` shows a toast error ("Enter a server parent path") when runtime environment is active, forcing manual input
2. `AddRepoDialog.tsx` "add" step shows a plain `<Input>` for server path when `isRuntimeEnvironmentActive`

Both locations need a "Browse" button that opens the `RemoteFileBrowser` inline, following the same pattern used in `RemoteStep`.

## Constraints

- **Architecture**: Must follow existing pattern from `AddRepoSteps.tsx` RemoteStep (toggle `browsing` state, render `RemoteFileBrowser` inline)
- **Compatibility**: Must not break local (non-remote) project creation flow
- **Cross-platform**: macOS, Linux, Windows support required (per AGENTS.md)
- **SSH use case**: All changes must consider SSH remote execution

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Reuse existing `RemoteFileBrowser` component | Already built, tested, and used in RemoteStep | — Pending |
| Inline browsing (replace dialog content) vs modal | Matches existing RemoteStep pattern | — Pending |

---
*Last updated: 2026-05-28 after initialization*
