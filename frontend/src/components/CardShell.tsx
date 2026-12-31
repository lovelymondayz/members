import type { ReactNode } from 'react'
import { inkOn } from '../lib/ink'

interface CardShellProps {
  color: string
  face: ReactNode
  panel: ReactNode
  className?: string
}

const FALLBACK = '#1F4E5F'

/**
 * The physical card: real ID-1 proportions, the store's colour on the face,
 * and a white panel for the data so it reads on any colour a store picks.
 */
export default function CardShell({ color, face, panel, className = '' }: CardShellProps) {
  const fill = color || FALLBACK
  return (
    <div
      className={`flex aspect-card w-full flex-col rounded-xl border border-border-strong p-2 ${inkOn(fill)} ${className}`}
      style={{ backgroundColor: fill }}
    >
      <div className="flex flex-1 flex-col justify-between gap-2 px-2 pb-3 pt-2">{face}</div>
      <div className="rounded-lg bg-surface p-3 text-text">{panel}</div>
    </div>
  )
}

/** The same card, thumbnail size: marks which store a row belongs to. */
export function CardChip({ color }: { color?: string }) {
  return (
    <span
      className="flex h-7 w-11 shrink-0 items-end rounded-sm border border-border-strong p-0.5"
      style={{ backgroundColor: color || FALLBACK }}
      aria-hidden="true"
    >
      <span className="h-2.5 w-full rounded-sm bg-surface" />
    </span>
  )
}
