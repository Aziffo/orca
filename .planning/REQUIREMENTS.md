# Requirements: Remote Folder Browser for Project Creation

**Defined:** 2026-05-28
**Core Value:** Users connected to a remote Orca Server can browse and select folders from the remote filesystem when creating or adding projects, instead of hardcoding paths.

## v1 Requirements

### CreateStep Integration

- [ ] **CREATE-01**: User sees a "Browse" button next to the Location field when creating a new project on a remote server
- [ ] **CREATE-02**: User can open the RemoteFileBrowser inline within the CreateStep dialog by clicking Browse
- [ ] **CREATE-03**: User can navigate the remote filesystem and select a folder as the parent path for project creation
- [ ] **CREATE-04**: Selected remote path auto-fills the Location field after selection
- [ ] **CREATE-05**: User can cancel browsing and return to the form with previous state preserved
- [ ] **CREATE-06**: Manual path input remains available as fallback alongside the Browse button

### Add Server Project Integration

- [ ] **ADD-01**: User sees a "Browse" button next to the Server path field when adding an existing server project
- [ ] **ADD-02**: User can open the RemoteFileBrowser inline within the Add dialog by clicking Browse
- [ ] **ADD-03**: User can navigate the remote filesystem and select a folder as the server project path
- [ ] **ADD-04**: Selected remote path auto-fills the Server path field after selection
- [ ] **ADD-05**: User can cancel browsing and return to the form with previous state preserved
- [ ] **ADD-06**: Manual path input remains available as fallback alongside the Browse button

### Target Resolution

- [ ] **TARGET-01**: RemoteFileBrowser receives the correct SSH target ID from the active runtime environment in CreateStep
- [ ] **TARGET-02**: RemoteFileBrowser receives the correct SSH target ID from the active runtime environment in Add step
- [ ] **TARGET-03**: Browse button is disabled when no SSH connection is available

## v2 Requirements

### Enhanced Browsing

- **ENH-01**: Recent server paths are remembered and offered as quick-pick options
- **ENH-02**: Git repositories are visually annotated in the file browser listing
- **ENH-03**: Initial browse path defaults to last-used server directory

## Out of Scope

| Feature | Reason |
|---------|--------|
| Remote folder creation | Users can SSH in to create directories; adds UI complexity |
| File selection | Only folders are valid project paths |
| Multi-select | Project creation/addition is single-path |
| Local flow changes | Local folder picker already works via native dialog |
| SSH reconnection UI | SSH target management is separate concern |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| CREATE-01 | Phase 1 | Complete |
| CREATE-02 | Phase 1 | Complete |
| CREATE-03 | Phase 1 | Complete |
| CREATE-04 | Phase 1 | Complete |
| CREATE-05 | Phase 1 | Complete |
| CREATE-06 | Phase 1 | Complete |
| ADD-01 | Phase 2 | Pending |
| ADD-02 | Phase 2 | Pending |
| ADD-03 | Phase 2 | Pending |
| ADD-04 | Phase 2 | Pending |
| ADD-05 | Phase 2 | Pending |
| ADD-06 | Phase 2 | Pending |
| TARGET-01 | Phase 1 | Complete |
| TARGET-02 | Phase 2 | Pending |
| TARGET-03 | Phase 1 | Complete |

**Coverage:**
- v1 requirements: 15 total
- Mapped to phases: 15
- Unmapped: 0 ✓

---
*Requirements defined: 2026-05-28*
*Last updated: 2026-05-28 after initial definition*
