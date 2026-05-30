# Roadmap: Remote Folder Browser for Project Creation

**Created:** 2026-05-28
**Phases:** 2 | **Requirements:** 15 mapped | **Coverage:** 100% ✓

## Phase 1: CreateStep Remote Browsing

**Goal:** Users can browse and select remote folders when creating a new project on a remote server.

**Requirements:** CREATE-01, CREATE-02, CREATE-03, CREATE-04, CREATE-05, CREATE-06, TARGET-01, TARGET-03

**Success Criteria:**
1. When runtime environment is active, CreateStep shows a Browse button (FolderOpen icon) next to the Location input
2. Clicking Browse replaces the form with RemoteFileBrowser, pre-navigated to `~` or current path
3. Selecting a folder fills the Location field with the resolved absolute path and returns to the form
4. Clicking Cancel returns to the form with previous state intact
5. Manual text input still works alongside the Browse button
6. Browse button is disabled when no SSH connection is available

**Estimated Plans:** 2-3

---

## Phase 2: Add Server Project Remote Browsing

**Goal:** Users can browse and select remote folders when adding an existing server project.

**Requirements:** ADD-01, ADD-02, ADD-03, ADD-04, ADD-05, ADD-06, TARGET-02

**Success Criteria:**
1. When runtime environment is active, the "Add a server project" step shows a Browse button next to Server path input
2. Clicking Browse replaces the form with RemoteFileBrowser
3. Selecting a folder fills the Server path field and returns to the form
4. Clicking Cancel returns to the form with previous state intact
5. Manual text input still works alongside the Browse button
6. The "Add Git Project" and "Open as Folder" buttons work correctly with browsed paths

**Plans:** 1 plan

Plans:
- [ ] 02-01-PLAN.md — Extract AddServerStep component with inline RemoteFileBrowser browse, wire into AddRepoDialog

---

## Phase Summary

| # | Phase | Goal | Requirements | Success Criteria |
|---|-------|------|--------------|------------------|
| 1 | CreateStep Remote Browsing | Browse remote folders during project creation | CREATE-01..06, TARGET-01, TARGET-03 | 6 |
| 2 | Add Server Project Remote Browsing | Browse remote folders when adding server project | ADD-01..06, TARGET-02 | 6 |

---
*Roadmap created: 2026-05-28*
