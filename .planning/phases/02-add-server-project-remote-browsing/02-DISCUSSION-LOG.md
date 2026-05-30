# Phase 2: Add Server Project Remote Browsing - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-05-30
**Phase:** 2-add-server-project-remote-browsing
**Areas discussed:** Browse button placement, Post-selection behavior, Initial browse path, Component structure

---

## Browse Button Placement

| Option | Description | Selected |
|--------|-------------|----------|
| Icon next to input (Phase 1) | FolderOpen outline icon button in a flex row right of the Server path input; leaves the 2-button grid intact | ✓ |
| Wide separate button | Full-width Browse button above/below the input, outside the grid | |

**User's choice:** Icon next to input (Phase 1 pattern)
**Notes:** Consistency with CreateStep / RemoteStep.

---

## Post-Selection Behavior

| Option | Description | Selected |
|--------|-------------|----------|
| Just fill Server path | Write resolved path to field, return to form; user still picks Add Git / Open as Folder | ✓ |
| Auto-detect git + pre-select | Detect `.git/` and highlight/disable the appropriate action button | |

**User's choice:** Just fill Server path
**Notes:** User initially didn't see the difference and asked for an explanation. Clarified that auto-detect would add a detection RPC on selection, a loading state, and self-changing button states. User confirmed option 1 after the explanation.

---

## Initial Browse Path

| Option | Description | Selected |
|--------|-------------|----------|
| Reuse typed value, else ~ | Start at whatever is in Server path; if empty, start at ~ | |
| Always ~ | Always start at home, ignore typed value | ✓ |

**User's choice:** Always ~
**Notes:** Intentionally differs from Phase 1's createParent reuse.

---

## Component Structure

| Option | Description | Selected |
|--------|-------------|----------|
| Extract to AddServerStep | Move inline JSX to its own component with browse props, mirroring CreateStep | ✓ |
| Inline with step guard | Render RemoteFileBrowser inline with `step==='add'` guard | |
| Let the planner decide | Defer as technical discretion | |

**User's choice:** "Lo que quede más profesional" → resolved to extract-to-component
**Notes:** Most professional + avoids the shared `browsing` flag colliding between steps + keeps the 40k-line AddRepoDialog manageable.

## Claude's Discretion

- Exact prop names and file location for the extracted `AddServerStep`.
- Error handling specifics for browse connection failures (inherit Phase 1).

## Deferred Ideas

- Git auto-detection on folder select — its own potential phase, out of scope here.
