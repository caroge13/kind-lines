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
          className="absolute inset-0 z-30 flex items-end justify-center bg-[#4a3d55]/20 p-4 pb-28 sm:items-center sm:pb-4"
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
            <SoftPanel className="relative p-5 sm:p-6">
              <button
                type="button"
                onClick={close}
                disabled={busy}
                aria-label="Close kindness note"
                className="absolute top-4 right-4 text-lg font-bold text-[#7a6b78] disabled:opacity-40"
              >
                ×
              </button>
              <h2 className="pr-8 text-xl font-extrabold">
                What kind thing did you do today?
              </h2>
              <p className="mt-1 text-sm font-semibold text-[#7a6b78]">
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
                  className="h-28 w-full resize-none rounded-2xl border border-[#eadfce] bg-white/80 px-4 py-3 text-sm font-semibold text-[#4a3d55] outline-none placeholder:text-[#b0a3a4] focus:border-[#cbb8ef] disabled:opacity-60"
                />
              </label>
              <div className="mt-1 text-right text-xs font-bold text-[#7a6b78]">
                {note.length}/200
              </div>
              {error ? (
                <p className="mt-3 text-sm font-semibold text-[#9a4d5c]">{error}</p>
              ) : null}
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => submit(true)}
                  disabled={busy}
                  className="flex-1 rounded-full bg-[#efe8fb] px-4 py-3 text-sm font-extrabold text-[#7056ad] transition hover:bg-[#e6dcf8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8b72c4] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Leave a note
                </button>
                <button
                  type="button"
                  onClick={() => submit(false)}
                  disabled={busy}
                  className="flex-1 rounded-full bg-[#f3eee4] px-4 py-3 text-sm font-extrabold text-[#4a3d55] transition hover:bg-[#ebe3d4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8b72c4] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Just take a step
                </button>
              </div>
              <p className="mt-3 text-center text-xs font-semibold text-[#7a6b78]">
                Your avatar will walk the path, with or without a note.
              </p>
            </SoftPanel>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
