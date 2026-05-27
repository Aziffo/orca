# Phase 1 Research: CreateStep Remote Browsing

## RESEARCH COMPLETE

## Technical Approach

### The Core Challenge: SSH Targets vs Runtime Environments

The `RemoteFileBrowser` component uses `window.api.ssh.browseDir({ targetId, dirPath })` which calls the `ssh:browseDir` IPC handler. This requires an SSH target ID.

The runtime environment (Orca Server) connects via WebSocket, not SSH. `getActiveRuntimeTarget()` returns `{ kind: 'environment', environmentId }` — not an SSH target.

**Three viable approaches:**

### Approach A: Runtime RPC Browse Method (Recommended)

Add a `fs.browseDir` RPC method to the runtime server that lists directories without workspace ACL restrictions. The relay already has `fs.readDir` in `src/relay/fs-handler.ts` — add an unrestricted variant.

**Pros:** Clean architecture, no SSH dependency, works for any runtime environment
**Cons:** Requires server-side changes (relay fs-handler + runtime IPC registration)
**Files to modify:**
- `src/relay/fs-handler.ts` — Add `fs.browseDir` method (unrestricted)
- `src/main/ipc/` — Register runtime RPC passthrough for `fs.browseDir`
- `src/renderer/src/components/sidebar/RemoteFileBrowser.tsx` — Accept pluggable browse function
- `src/preload/api-types.ts` — Add type for new API

### Approach B: SSH Target Selection in Dialog

Require users to have an SSH target configured. Add a target selector to the CreateStep dialog when runtime environment is active.

**Pros:** No server changes, reuses existing infrastructure
**Cons:** Extra UX friction (select SSH target before browsing), requires SSH config

### Approach C: Hybrid — Auto-detect SSH Target

When runtime environment is active, check if any SSH target points to the same host. Auto-select it for browsing.

**Pros:** Seamless if SSH target exists, falls back to manual path entry if not
**Cons:** Fragile host matching, doesn't work without SSH config

### Recommendation

**Approach A** is the cleanest long-term solution. However, it requires server-side changes that may be out of scope for this feature.

**Approach B** is the pragmatic choice if server changes are not feasible. It follows the existing RemoteStep pattern exactly.

**For planning:** The planner should evaluate which approach fits the project's architecture best. Approach B is simpler and can be implemented entirely in the renderer.

## Existing Patterns to Follow

### RemoteStep Browsing Pattern (AddRepoSteps.tsx:192-309)
```tsx
const [browsing, setBrowsing] = useState(false)

if (browsing && selectedTargetId) {
  return (
    <>
      <DialogHeader>
        <DialogTitle>Browse remote filesystem</DialogTitle>
        <DialogDescription>Navigate to a directory and click Select.</DialogDescription>
      </DialogHeader>
      <RemoteFileBrowser
        targetId={selectedTargetId}
        initialPath={remotePath || '~'}
        onSelect={(path) => { onRemotePathChange(path); setBrowsing(false) }}
        onCancel={() => setBrowsing(false)}
      />
    </>
  )
}
```

### Browse Button Pattern (AddRepoSteps.tsx:286-294)
```tsx
<Button
  variant="outline"
  size="sm"
  className="h-8 px-2 shrink-0"
  onClick={() => setBrowsing(true)}
  disabled={!selectedTargetId || isAddingRemote}
>
  <FolderOpen className="size-3.5" />
</Button>
```

## Key Files

| File | Role |
|------|------|
| `src/renderer/src/components/sidebar/AddRepoCreateStep.tsx` | Integration target — CreateStep UI and useCreateRepo hook |
| `src/renderer/src/components/sidebar/AddRepoDialog.tsx` | Parent dialog — wires CreateStep props, has isRuntimeEnvironmentActive |
| `src/renderer/src/components/sidebar/RemoteFileBrowser.tsx` | Existing browser component — needs targetId |
| `src/renderer/src/components/sidebar/AddRepoSteps.tsx` | Reference pattern — RemoteStep with inline browsing |
| `src/main/ipc/ssh-browse.ts` | SSH browse backend — `ssh:browseDir` IPC handler |
| `src/relay/fs-handler.ts` | Relay fs operations — `fs.readDir` with ACL restrictions |
| `src/renderer/src/runtime/runtime-rpc-client.ts` | Runtime RPC — `callRuntimeRpc`, `getActiveRuntimeTarget` |

## Validation Architecture

Not applicable — this is a UI integration task, not a new system. Testing approach:
- Manual verification with remote Orca Server
- Unit tests for any new helper functions
- Component tests for CreateStep browsing toggle

---
*Research: 2026-05-28 (inline from codebase analysis)*
