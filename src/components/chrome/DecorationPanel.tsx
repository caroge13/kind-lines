import { AnimatePresence, motion } from 'motion/react'
import type { PlacedDecoration } from '../../data/worldTypes'
import { SoftPanel } from '../ui/SoftPanel'

type DecorationPanelProps = {
  decoration: PlacedDecoration | null
  owned: boolean
  busy?: boolean
  onClose: () => void
  onMove: () => void
  onPutAway: () => void
}

export function DecorationPanel({
  decoration,
  owned,
  busy = false,
  onClose,
  onMove,
  onPutAway,
}: DecorationPanelProps) {
  return (
    <AnimatePresence>
      {decoration ? (
        <motion.div
          className="absolute inset-0 z-30"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="decoration-title"
            className="absolute inset-x-3 top-28 sm:inset-auto sm:top-28 sm:left-6 sm:w-[280px]"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            onClick={(event) => event.stopPropagation()}
          >
            <SoftPanel className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 id="decoration-title" className="text-base font-extrabold">
                    {decoration.name}
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-[#7a6b78]">
                    {owned
                      ? 'Your little meadow treasure'
                      : `Placed by ${decoration.ownerNickname}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close decoration"
                  className="text-lg font-bold text-[#7a6b78]"
                >
                  ×
                </button>
              </div>
              {owned ? (
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={onMove}
                    className="flex-1 rounded-full bg-[#efe8fb] px-3 py-2 text-sm font-extrabold text-[#7056ad] disabled:opacity-60"
                  >
                    Move
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={onPutAway}
                    className="flex-1 rounded-full bg-[#f3eee4] px-3 py-2 text-sm font-extrabold text-[#4a3d55] disabled:opacity-60"
                  >
                    Put away
                  </button>
                </div>
              ) : null}
            </SoftPanel>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
