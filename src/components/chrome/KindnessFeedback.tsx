import { AnimatePresence, motion } from 'motion/react'

type KindnessFeedbackProps = {
  message: string | null
  seeds: number | null
}

export function KindnessFeedback({ message, seeds }: KindnessFeedbackProps) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-24 z-20 flex justify-center px-4 sm:bottom-28">
      <AnimatePresence>
        {message ? (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            className="rounded-full border border-white/80 bg-panel/94 px-4 py-2 text-center shadow-[0_12px_28px_rgba(61,52,44,0.14)]"
          >
            <p className="text-sm font-extrabold text-ink">{message}</p>
            {seeds !== null ? (
              <p className="mt-0.5 text-xs font-bold text-sage">
                +{seeds} seeds
              </p>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
