import type { ReactNode } from 'react'

export type SoftPanelVariant =
  | 'panel'
  | 'inventory'
  | 'journal'
  | 'guide'
  | 'speech'
  | 'menu'

type SoftPanelProps = {
  children: ReactNode
  className?: string
  variant?: SoftPanelVariant
}

const VARIANT_CLASS: Record<SoftPanelVariant, string> = {
  panel:
    'rounded-[28px] border border-white/70 bg-panel/94 shadow-[0_14px_32px_rgba(61,52,44,0.14)] backdrop-blur-sm',
  inventory:
    'rounded-[28px] border border-beige/90 bg-panel/96 shadow-[0_16px_34px_rgba(61,52,44,0.16)] backdrop-blur-sm',
  journal:
    'kl-journal rounded-[26px] border border-beige shadow-[0_16px_34px_rgba(61,52,44,0.16)]',
  guide:
    'overflow-hidden rounded-[26px] border border-sage/35 bg-panel/96 shadow-[0_16px_34px_rgba(61,52,44,0.15)] backdrop-blur-sm',
  speech:
    'rounded-[22px] border border-blush/80 bg-panel/96 shadow-[0_12px_26px_rgba(61,52,44,0.14)] backdrop-blur-sm',
  menu:
    'rounded-[18px] border border-earth/25 bg-panel/96 shadow-[0_10px_22px_rgba(61,52,44,0.14)] backdrop-blur-sm',
}

export function SoftPanel({
  children,
  className = '',
  variant = 'panel',
}: SoftPanelProps) {
  return <div className={`${VARIANT_CLASS[variant]} ${className}`}>{children}</div>
}
