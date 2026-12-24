import { motion } from 'motion/react'
import { UI_ASSETS } from '../../assets/uiAssets'
import { SoftPanel } from '../ui/SoftPanel'

type MeadowHeaderProps = {
  worldName: string
  seeds: number
  seedPulse?: boolean
  onShop: () => void
  onInvite: () => void
  onHelp: () => void
}

export function MeadowHeader({
  worldName,
  seeds,
  seedPulse = false,
  onShop,
  onInvite,
  onHelp,
}: MeadowHeaderProps) {
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start gap-2 p-2 sm:flex-nowrap sm:justify-between sm:gap-3 sm:p-5">
      <div className="pointer-events-auto flex min-w-0 flex-1 items-center gap-2 sm:flex-none">
        <SoftPanel variant="chip" className="flex shrink-0 items-center gap-1.5 whitespace-nowrap px-1 py-0.5 sm:gap-2 sm:px-2.5">
          <SproutIcon />
          <span className="text-sm font-extrabold tracking-tight sm:text-base">
            Kind Lines
          </span>
        </SoftPanel>
        <SoftPanel variant="chip" className="hidden min-w-0 items-center gap-1.5 px-1 py-0.5 sm:flex sm:gap-2 sm:px-2.5">
          <PeopleIcon />
          <span className="truncate text-sm font-bold sm:text-base">{worldName}</span>
        </SoftPanel>
      </div>

      <div className="pointer-events-auto flex shrink-0 items-center gap-1 sm:gap-2">
        <SoftPanel
          variant="chip"
          className="relative flex items-center gap-1.5 px-1.5 py-0.5 sm:px-2"
        >
          <SeedIcon />
          <motion.span
            key={seeds}
            initial={seedPulse ? { scale: 1.18, color: '#6f8b5c' } : false}
            animate={{ scale: 1, color: '#3d342c' }}
            className="text-sm font-extrabold"
          >
            {seeds}
          </motion.span>
          <span className="hidden text-sm font-bold text-ink-soft sm:inline">
            seeds
          </span>
        </SoftPanel>
        <button
          type="button"
          onClick={onShop}
          aria-label="Open inventory"
          className="kl-nav whitespace-nowrap px-1 sm:px-2"
        >
          Inventory
        </button>
        <button
          type="button"
          onClick={onInvite}
          className="kl-nav-strong whitespace-nowrap px-1 sm:px-2"
        >
          Invite
        </button>
        <button
          type="button"
          onClick={onHelp}
          aria-label="Open how to play"
          className="kl-icon-btn grid h-10 w-10 place-items-center sm:h-11 sm:w-11"
        >
          <img
            src={UI_ASSETS.helpRoundIcon}
            alt=""
            className="h-full w-full object-contain"
          />
        </button>
      </div>

      <SoftPanel
        variant="chip"
        className="pointer-events-auto flex w-fit max-w-full items-center gap-1.5 px-1 py-0.5 sm:hidden"
      >
        <PeopleIcon />
        <span className="text-sm font-bold">{worldName}</span>
      </SoftPanel>
    </header>
  )
}

function SproutIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M9 15c0-4 .6-7 3.4-9.4" stroke="#6f8b5c" strokeWidth="1.6" fill="none" />
      <path d="M9 10C6.4 9.4 4.4 7.4 4.4 4.8 7.6 5.2 9.4 7.2 9.4 10Z" fill="#7d9968" />
      <path d="M9.6 8.8c2.6-.8 4.6-3 4.4-5.6-3 .6-4.8 2.8-4.4 5.6Z" fill="#b7d98a" />
    </svg>
  )
}

function PeopleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="6" cy="5.5" r="2.2" fill="#6f8b5c" />
      <circle cx="10.4" cy="6" r="1.8" fill="#d7a0a6" />
      <path d="M2.6 13c.4-2.4 2-3.6 3.5-3.6S9.2 10.6 9.6 13" fill="#6f8b5c" />
      <path d="M8.8 13c.3-1.8 1.4-2.8 2.6-2.8 1.3 0 2.3 1 2.6 2.8" fill="#d7a0a6" />
    </svg>
  )
}

function SeedIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 13c3.4-2.2 5-5 5-7.4C10.2 5.8 8.4 7.4 8 9.2 7.6 7.4 5.8 5.8 3 5.6 3 8 4.6 10.8 8 13Z" fill="#6f8b5c" />
    </svg>
  )
}
