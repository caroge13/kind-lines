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
          className="absolute inset-0 z-30 flex items-start justify-end bg-[#4a3d55]/10 p-4 pt-20"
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
            <SoftPanel className="p-4">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-base font-extrabold">{title}</h2>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close notice"
                  className="text-lg font-bold text-[#7a6b78]"
                >
                  ×
                </button>
              </div>
              <p className="mt-2 text-sm font-semibold text-[#7a6b78]">{body}</p>
            </SoftPanel>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
