---
phase: 2
slug: add-server-project-remote-browsing
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-05-30
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest |
| **Config file** | `config/vitest.config.ts` |
| **Quick run command** | `pnpm test -- src/renderer/src/components/sidebar/remote-file-browser-helpers.test.ts` |
| **Full suite command** | `pnpm test` |
| **Estimated runtime** | ~10 seconds (quick) |

---

## Sampling Rate

- **After every task commit:** Run `pnpm test -- src/renderer/src/components/sidebar/remote-file-browser-helpers.test.ts` (confirms the unchanged helpers/types `AddServerStep` consumes have no regressions)
- **After every plan wave:** Run `pnpm test`
- **Before `/gsd:verify-work`:** Full suite green + manual smoke of the Browse button in the Add-server-project dialog
- **Max feedback latency:** ~10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 02-01-* | 01 | 1 | TARGET-02 | — | browseRemoteFn routes to the active runtime environment | unit (existing helper) | `pnpm test -- src/renderer/src/components/sidebar/remote-file-browser-helpers.test.ts` | ✅ | ⬜ pending |
| 02-01-* | 01 | 1 | ADD-01..ADD-06 | — | Browse button + RemoteFileBrowser flow in the add-server form | manual | smoke per Manual-Only table | N/A | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

*Existing infrastructure covers all phase requirements.* No new test files needed — `remote-file-browser-helpers.test.ts` already covers the `DirEntry`/`BrowseFn` types `AddServerStep` reuses. No framework install required (Vitest configured).

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Browse button renders next to Server path input when runtime env active | ADD-01 | Electron modal with deep IPC deps (`window.api`, store subscriptions); no RTL harness for the dialog | Open Add-repo dialog with an active runtime environment, go to "Add a server project" step; confirm a `FolderOpen` outline icon button sits in a flex row right of the Server path input |
| RemoteFileBrowser renders inline on Browse click | ADD-02 | Same | Click Browse; dialog content swaps to RemoteFileBrowser, header reads "Browse remote filesystem" |
| Navigate and select a folder | ADD-03 | Same | Navigate from `~`; select a folder |
| Selected path auto-fills serverPath | ADD-04 | Same | After selecting, form returns and Server path input shows the resolved absolute path |
| Cancel returns to form with serverPath unchanged | ADD-05 | Same | Type a path, open Browse, Cancel; confirm prior serverPath value is intact |
| Manual text input fallback still works | ADD-06 | Same | Type a path manually without using Browse; "Add Git Project"/"Open as Folder" still work |
| Browse button disabled when no SSH/runtime browse capability | (carried Phase 1 rule) | Same | With no runtime browse capability, confirm Browse button is disabled |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or are listed in Manual-Only with justification
- [ ] Sampling continuity: existing helper test runs per commit
- [ ] Wave 0 covers all MISSING references (none — no gaps)
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
