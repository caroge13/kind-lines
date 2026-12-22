import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import type { Friend } from '../../data/types'
import { getCharacterSprite } from '../../scene/assets'
import { SoftPanel } from '../ui/SoftPanel'

type FriendProfilePanelProps = {
  friend: Friend | null
  onClose: () => void
}

export function FriendProfilePanel({
  friend,
  onClose,
}: FriendProfilePanelProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (friend) closeRef.current?.focus()
  }, [friend])

  return (
    <AnimatePresence>
      {friend ? (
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
            aria-labelledby="friend-notes-title"
            className="absolute inset-x-3 top-28 sm:inset-auto sm:top-28 sm:left-6 sm:w-[320px]"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            onClick={(event) => event.stopPropagation()}
          >
            <SoftPanel className="relative flex max-h-[calc(100dvh-8.75rem)] min-h-0 flex-col overflow-hidden p-4 sm:max-h-[calc(100dvh-9.5rem)] sm:p-5">
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close friend notes"
                className="absolute top-3 right-3 text-lg font-bold text-[#7a6b78]"
              >
                ×
              </button>
              <div className="flex items-center gap-3 pr-6">
                <img
                  src={
                    getCharacterSprite(
                      friend.characterKey,
                      friend.pose,
                      friend.id,
                    ).src
                  }
                  alt=""
                  className="h-14 w-14 object-contain object-bottom"
                />
                <div>
                  <h2
                    id="friend-notes-title"
                    className="text-lg font-extrabold"
                  >
                    {friend.name}
                  </h2>
                  <p
                    className={`text-sm font-bold ${
                      friend.pose === 'rest'
                        ? 'text-[#7a6b78]'
                        : 'text-[#6ea35a]'
                    }`}
                  >
                    {friend.status}
                  </p>
                </div>
              </div>
              <h3 className="mt-4 text-sm font-extrabold text-[#7a6b78]">
                Recent kindnesses
              </h3>
              {friend.notes.length > 0 ? (
                <ul className="mt-2 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
                  {friend.notes.map((note) => (
                    <li
                      key={note.id}
                      className="rounded-2xl bg-white/80 px-3 py-2"
                    >
                      <p className="break-words text-sm font-semibold">
                        {note.text}
                      </p>
                      <p className="mt-1 text-xs font-bold text-[#7a6b78]">
                        {note.when}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm font-semibold text-[#7a6b78]">
                  No notes yet. Quiet steps still help the path grow.
                </p>
              )}
            </SoftPanel>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
