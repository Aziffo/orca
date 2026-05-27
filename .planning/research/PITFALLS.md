# Pitfalls Research: Remote File Browser Integration

## 1. Missing targetId Resolution

**Warning:** Runtime environment ID is not the same as SSH target ID. Passing the wrong ID to `RemoteFileBrowser` causes "SSH connection not found" errors.

**Prevention:** Inspect how `RemoteStep` resolves `selectedTargetId` from SSH targets list. Check if runtime environments store a `sshTargetId` field or if they ARE the target ID. Trace the data flow from `useAppStore.getState().settings?.activeRuntimeEnvironmentId`.

**Phase:** Phase 1

## 2. Dialog State Cleanup on Browse Cancel

**Warning:** If user opens browser, navigates several directories, then cancels — the form state must remain exactly as it was. Stale browsing state could leak on re-open.

**Prevention:** Reset `browsing` state on cancel. The `RemoteFileBrowser` already manages its own internal state cleanup via `genRef`. Follow RemoteStep pattern exactly.

**Phase:** Phase 1

## 3. Path Format Mismatch Between Browser and Create

**Warning:** `RemoteFileBrowser.onSelect` returns an absolute resolved path (e.g., `/home/user/projects`). The `CreateStep` `createParent` field may expect different format.

**Prevention:** Verify that `handleCreate` in `useCreateRepo` passes `parentPath` directly to `repo.create` RPC. Check runtime RPC `repo.create` accepts absolute paths. (It does — `parentPath` is used as-is.)

**Phase:** Phase 1

## 4. Race Condition: SSH Connection Drops During Browse

**Warning:** If SSH connection drops while user is browsing, the browser shows errors but the dialog doesn't offer reconnection.

**Prevention:** `RemoteFileBrowser` already handles errors via its `error` state. The existing error display is sufficient. Don't add reconnection UI — that's SSH target management scope.

**Phase:** Out of scope

## 5. Breaking Local (Non-Remote) Flow

**Warning:** Adding browse button unconditionally would break local project creation where no SSH target exists.

**Prevention:** Only show browse button when `manualParentEntry` is true (i.e., `isRuntimeEnvironmentActive`). The local flow uses `window.api.repos.pickDirectory()` and must remain unchanged.

**Phase:** Phase 1

## 6. Dialog Height Overflow

**Warning:** `RemoteFileBrowser` is a tall component (directory listing + filter input + breadcrumbs). Rendering it inside the existing dialog may cause overflow.

**Prevention:** Check `DialogContent` max-height and scroll behavior. The existing RemoteStep already renders `RemoteFileBrowser` inside the same dialog — if it works there, it works for CreateStep too.

**Phase:** Phase 1

---
*Research: 2026-05-28*
