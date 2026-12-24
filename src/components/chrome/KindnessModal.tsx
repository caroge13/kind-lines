import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { SoftPanel } from '../ui/SoftPanel'

type KindnessModalProps = {
  open: boolean
  busy?: boolean
  error?: string | null
  onClose: () => void
  onSubmit: (note: string | null) => void
}

export function KindnessModal({
  open,
  busy = false,
  error = null,
  onClose,
  onSubmit,
}: KindnessModalProps) {
  const [note, setNote] = useState('')
  const [wasOpen, setWasOpen] = useState(open)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  if (open !== wasOpen) {
    setWasOpen(open)
    if (!open) setNote('')
  }

  useEffect(() => {
    if (open) textareaRef.current?.focus()
  }, [open])

  const close = () => {
    setNote('')
    onClose()
  }

  const submit = (withNote: boolean) => {
    if (busy) return
    const nextNote = withNote && note.trim() ? note.trim() : null
    onSubmit(nextNote)
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="kl-overlay-strong absolute inset-0 z-30 flex items-end justify-center p-4 pb-28 sm:items-center sm:pb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={busy ? undefined : close}
        >
          <motion.div
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 16, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md"
          >
            <SoftPanel variant="journal" className="relative px-2 py-1 sm:px-3">
              <button
                type="button"
                onClick={close}
                disabled={busy}
                aria-label="Close kindness note"
                className="absolute top-3 right-3 text-lg font-bold text-ink-soft disabled:opacity-40"
              >
                ×
              </button>
              <p className="text-[11px] font-extrabold tracking-wide text-earth uppercase">
                Meadow journal
              </p>
              <h2 className="mt-1 pr-8 text-xl font-extrabold">
                What kind thing did you do today?
              </h2>
              <span className="kl-stitch mt-2" />
              <p className="mt-1 text-sm font-semibold text-ink-soft">
                A short note is optional. You can also just take a step.
              </p>
              <label className="mt-4 block">
                <span className="sr-only">Kindness note</span>
                <textarea
                  ref={textareaRef}
                  value={note}
                  maxLength={200}
                  disabled={busy}
                  onChange={(event) => setNote(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                      event.preventDefault()
                      submit(true)
                    }
                  }}
                  placeholder="Checked in on a friend, helped someone out..."
                  className="kl-field h-28 resize-none px-4 py-3 text-sm font-semibold disabled:opacity-60"
                />
              </label>
              <div className="mt-1 text-right text-xs font-bold text-ink-soft">
                {note.length}/200
              </div>
              {error ? (
                <p className="mt-3 text-sm font-semibold text-danger">{error}</p>
              ) : null}
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => submit(true)}
                  disabled={busy}
                  className="kl-btn-soft flex-1"
                >
                  Leave a note
                </button>
                <button
                  type="button"
                  onClick={() => submit(false)}
                  disabled={busy}
                  className="kl-btn-secondary flex-1"
                >
                  Just take a step
                </button>
              </div>
              <p className="mt-3 text-center text-xs font-semibold text-ink-soft">
                Your avatar will walk the path, with or without a note.
              </p>
            </SoftPanel>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
