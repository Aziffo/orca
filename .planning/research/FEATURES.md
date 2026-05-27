# Features Research: Remote Folder Browsing in Project Creation

## Table Stakes (Must Have)

| Feature | Complexity | Notes |
|---------|-----------|-------|
| Browse button next to path input | Low | Already pattern-established in RemoteStep (FolderOpen icon button) |
| Inline RemoteFileBrowser rendering | Low | Same toggle pattern as RemoteStep: `browsing` state → render browser |
| Path auto-fill from selection | Low | `onSelect` callback writes selected path back to parent/server path state |
| Cancel browsing returns to form | Trivial | `onCancel` toggles `browsing` back to false |
| Manual path input fallback | None | Already exists — keep the text input alongside browse button |

## Differentiators (Nice to Have)

| Feature | Complexity | Notes |
|---------|-----------|-------|
| Initial path from recent projects | Medium | Could pre-navigate to last-used server path |
| Show git repos with badge | Medium | RemoteFileBrowser could annotate entries with `.git` detection |

## Anti-Features (Deliberately Excluded)

| Feature | Why Not |
|---------|---------|
| File selection | Only folders are valid project paths — files show "can't be opened" hint |
| Multi-select | Project creation/addition is single-path |
| Remote file editing | Out of scope — this is a picker, not a file manager |
| Creating new folders remotely | Adds complexity, users can SSH in to create directories |

## Feature Dependencies

```
Browse button → requires targetId from active runtime environment
RemoteFileBrowser → requires SSH connection to be established
Path auto-fill → requires CreateStep/AddDialog to accept external path updates
```

---
*Research: 2026-05-28*
