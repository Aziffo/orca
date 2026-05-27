import React from 'react'

type RepoKind = 'git' | 'folder'

type KindCardProps = {
  kind: RepoKind
  selected: boolean
  disabled: boolean
  onSelect: () => void
  onArrowNav: () => void
  icon: React.ReactNode
  title: string
  caption: string
}

export function KindCard({
  kind,
  selected,
  disabled,
  onSelect,
  onArrowNav,
  icon,
  title,
  caption
}: KindCardProps): React.JSX.Element {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      tabIndex={selected ? 0 : -1}
      onClick={onSelect}
      onKeyDown={(e) => {
        // Why: WAI-ARIA radiogroup spec expects all four arrow keys to move
        // selection. Left/Right handle the horizontal grid layout; Up/Down
        // are added so vertical nav (e.g. screen-reader users, future layout
        // changes) behaves the same.
        if (
          e.key === 'ArrowLeft' ||
          e.key === 'ArrowRight' ||
          e.key === 'ArrowUp' ||
          e.key === 'ArrowDown'
        ) {
          e.preventDefault()
          onArrowNav()
        } else if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          onSelect()
        }
      }}
      disabled={disabled}
      data-kind={kind}
      className={`group relative flex items-center gap-3 rounded-md border px-3.5 py-3.5 text-left text-xs transition-colors cursor-pointer outline-none ${
        selected ? 'border-foreground/30 bg-accent' : 'border-border hover:bg-accent/50'
      } focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60`}
    >
      {/* Icon chip gives the glyph enough weight to sit balanced next to the title block. */}
      <span
        className={`shrink-0 inline-flex items-center justify-center size-8 rounded-md border transition-colors ${
          selected
            ? 'border-foreground/20 bg-background/60 text-foreground'
            : 'border-border/70 bg-background/30 text-muted-foreground group-hover:text-foreground'
        }`}
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-[13px] font-medium leading-tight">{title}</span>
        <span className="block text-[11px] text-muted-foreground leading-snug mt-0.5">
          {caption}
        </span>
      </span>
    </button>
  )
}
