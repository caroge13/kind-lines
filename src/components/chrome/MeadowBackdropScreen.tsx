import type { ReactNode } from 'react'
import { MEADOW_BACKGROUND } from '../../scene/assets'
import { SoftPanel } from '../ui/SoftPanel'

type MeadowBackdropScreenProps = {
  children: ReactNode
}

export function MeadowBackdropScreen({ children }: MeadowBackdropScreenProps) {
  return (
    <main className="relative flex h-full w-full items-center justify-center overflow-hidden p-4">
      <img
        src={MEADOW_BACKGROUND}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="kl-overlay-strong absolute inset-0" />
      <SoftPanel className="relative z-10 w-full max-w-md p-5 sm:p-6">
        {children}
      </SoftPanel>
    </main>
  )
}
