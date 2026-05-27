# Architecture Research: RemoteFileBrowser Integration

## Component Boundaries

```
AddRepoDialog (orchestrator)
├── CreateStep (project creation form)
│   ├── [NEW] Browse button → toggles browsing state
│   └── [NEW] RemoteFileBrowser (inline, when browsing=true)
├── Add step (server project path form, when isRuntimeEnvironmentActive)
│   ├── [NEW] Browse button → toggles browsing state
│   └── [NEW] RemoteFileBrowser (inline, when browsing=true)
└── RemoteStep (existing — already has RemoteFileBrowser)
```

## Data Flow

```
User clicks Browse → setBrowsing(true)
  → RemoteFileBrowser renders with targetId + initialPath
  → User navigates remote filesystem via SSH exec (ssh:browseDir IPC)
  → User clicks Select → onSelect(path) fires
  → Parent callback: setCreateParent(path) or setServerPath(path)
  → setBrowsing(false) → form re-renders with selected path
```

## targetId Resolution

The `RemoteFileBrowser` requires a `targetId` (SSH target identifier). In the existing RemoteStep, this comes from the user's SSH target selection. For the runtime environment flows:

- **CreateStep**: The active runtime environment has an associated SSH target. Need to resolve `targetId` from `useAppStore.getState().settings?.activeRuntimeEnvironmentId`
- **Add step (server path)**: Same — derive from active runtime environment

Check `RuntimeEnvironmentsPane` and runtime environment types for how `targetId` maps to environment ID.

## State Management Pattern (from RemoteStep)

```tsx
const [browsing, setBrowsing] = useState(false)

if (browsing && targetId) {
  return (
    <>
      <DialogHeader>...</DialogHeader>
      <RemoteFileBrowser
        targetId={targetId}
        initialPath={currentPath || '~'}
        onSelect={(path) => { onPathChange(path); setBrowsing(false) }}
        onCancel={() => setBrowsing(false)}
      />
    </>
  )
}
// ... normal form rendering
```

## Build Order

1. **Phase 1**: Integrate into CreateStep (higher user impact — new project creation)
2. **Phase 2**: Integrate into Add step server path (secondary flow)
3. **Phase 3**: Polish and edge cases (error handling, loading states)

---
*Research: 2026-05-28*
