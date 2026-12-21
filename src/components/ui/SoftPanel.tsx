import type { ReactNode } from 'react'

type SoftPanelProps = {
  children: ReactNode
  className?: string
}

export function SoftPanel({ children, className = '' }: SoftPanelProps) {
  return (
    <div
      className={`rounded-[28px] border border-white/75 bg-[#fffaf3]/92 shadow-[0_14px_32px_rgba(74,61,85,0.14)] backdrop-blur-sm ${className}`}
    >
      {children}
    </div>
  )
}
