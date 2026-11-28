// Lucide, always: one wrapper so every icon takes the kit's stroke (CSS px at any size) and size.
import type { ComponentType } from 'react'
import { useKit } from '../lib/tokens'

export type IconType = ComponentType<{ size?: number | string; strokeWidth?: number; absoluteStrokeWidth?: boolean; className?: string; 'aria-hidden'?: boolean }>

export function Icon({ as: C, size, className = '' }: { as: IconType; size?: number; className?: string }) {
  const k = useKit()
  return <C size={size ?? k.iconSize} strokeWidth={k.iconStroke} absoluteStrokeWidth aria-hidden className={`shrink-0 ${className}`} />
}
