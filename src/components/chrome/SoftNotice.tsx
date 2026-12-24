import { AnimatePresence, motion } from 'motion/react'
import { SoftPanel } from '../ui/SoftPanel'

type SoftNoticeProps = {
  open: boolean
  title: string
  body: string
  onClose: () => void
}

export function SoftNotice({ open, title, body, onClose }: SoftNoticeProps) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="kl-overlay absolute inset-0 z-30 flex items-start justify-end p-4 pt-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ y: -8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -8, opacity: 0 }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-xs"
          >
            <SoftPanel className="px-2 py-1">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-base font-extrabold">{title}</h2>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close notice"
                  className="text-lg font-bold text-ink-soft"
                >
                  ×
                </button>
              </div>
              <p className="mt-2 text-sm font-semibold text-ink-soft">{body}</p>
            </SoftPanel>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
