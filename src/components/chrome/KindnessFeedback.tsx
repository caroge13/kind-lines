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
            className="kl-toast px-2 py-0.5 text-center"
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
