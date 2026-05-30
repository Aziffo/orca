import React from 'react'
import { FolderOpen } from 'lucide-react'
import { DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { RemoteFileBrowser } from './RemoteFileBrowser'
import type { DirEntry } from './remote-file-browser-helpers'

export type AddServerStepProps = {
  serverPath: string
  isAddingServerPath: boolean
  browsing?: boolean
  onBrowse?: () => void
  onCancelBrowse?: () => void
  browseFn?: (args: { targetId: string; dirPath: string }) => Promise<{
    resolvedPath: string
    entries: DirEntry[]
  }>
  onServerPathChange: (value: string) => void
  onAddGit: () => void
  onAddFolder: () => void
  onGoToClone: () => void
  onGoToCreate: () => void
}

export function AddServerStep({
  serverPath,
  isAddingServerPath,
  browsing,
  onBrowse,
  onCancelBrowse,
  browseFn,
  onServerPathChange,
  onAddGit,
  onAddFolder,
  onGoToClone,
  onGoToCreate
}: AddServerStepProps): React.JSX.Element {
  if (browsing && browseFn && onCancelBrowse) {
    return (
      <>
        <DialogHeader>
          <DialogTitle>Browse remote filesystem</DialogTitle>
          <DialogDescription>
            Navigate to a directory and click Select to choose it.
          </DialogDescription>
        </DialogHeader>
        <RemoteFileBrowser
          targetId="runtime"
          // D-04: always open at ~ regardless of what serverPath contains
          initialPath="~"
          browseFn={browseFn}
          onSelect={(path) => {
            onServerPathChange(path)
            onCancelBrowse()
          }}
          onCancel={onCancelBrowse}
        />
      </>
    )
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Add a server project</DialogTitle>
        <DialogDescription>
          Add a Git repository or folder that already exists on the selected runtime server.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-3 pt-2">
        <div className="space-y-1">
          <label
            htmlFor="server-project-path"
            className="text-[11px] font-medium text-muted-foreground block"
          >
            Server path
          </label>
          <div className="flex gap-2">
            <Input
              id="server-project-path"
              value={serverPath}
              onChange={(event) => onServerPathChange(event.target.value)}
              placeholder="/home/user/project"
              className="h-11 text-sm font-mono flex-1"
              disabled={isAddingServerPath}
              autoFocus
              spellCheck={false}
            />
            <Button
              variant="outline"
              size="sm"
              className="h-11 px-3 shrink-0"
              onClick={onBrowse}
              disabled={isAddingServerPath || !onBrowse}
              aria-label="Browse remote filesystem"
            >
              <FolderOpen className="size-4" />
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button
            onClick={onAddGit}
            disabled={!serverPath.trim() || isAddingServerPath}
            className="h-10"
          >
            Add Git Project
          </Button>
          <Button
            onClick={onAddFolder}
            disabled={!serverPath.trim() || isAddingServerPath}
            variant="outline"
            className="h-10"
          >
            Open as Folder
          </Button>
        </div>
        <div className="flex items-center justify-center gap-4 pt-1">
          <button
            type="button"
            onClick={onGoToClone}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer rounded focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            Clone into server path
          </button>
          <button
            type="button"
            onClick={onGoToCreate}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer rounded focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            Create on server
          </button>
        </div>
      </div>
    </>
  )
}
