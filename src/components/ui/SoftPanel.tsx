import type { ReactNode } from 'react'

export type SoftPanelVariant =
  | 'panel'
  | 'inventory'
  | 'journal'
  | 'guide'
  | 'speech'
  | 'menu'
  | 'chip'

type SoftPanelProps = {
  children: ReactNode
  className?: string
  variant?: SoftPanelVariant
}

const VARIANT_CLASS: Record<SoftPanelVariant, string> = {
  panel: 'kl-panel',
  inventory: 'kl-panel kl-panel-inventory',
  journal: 'kl-panel kl-panel-journal',
  guide: 'kl-panel kl-panel-guide',
  speech: 'kl-panel kl-panel-speech',
  menu: 'kl-panel kl-panel-menu',
  chip: 'kl-chip',
}

export function SoftPanel({
  children,
  className = '',
  variant = 'panel',
}: SoftPanelProps) {
  return <div className={`${VARIANT_CLASS[variant]} ${className}`}>{children}</div>
}
