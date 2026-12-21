import { AnimatePresence, motion } from 'motion/react'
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
  return (
    <AnimatePresence>
      {friend ? (
        <motion.div
          className="absolute inset-x-3 bottom-28 z-30 sm:inset-auto sm:top-28 sm:left-6 sm:w-[320px]"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
        >
          <SoftPanel className="relative p-4 sm:p-5">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close friend notes"
              className="absolute top-3 right-3 text-lg font-bold text-[#7a6b78]"
            >
              ×
            </button>
            <div className="flex items-center gap-3 pr-6">
              <img
                src={getCharacterSprite(friend.characterKey, 'idle', friend.id).src}
                alt=""
                className="h-14 w-12 object-contain object-bottom"
              />
              <div>
                <h2 className="text-lg font-extrabold">{friend.name}</h2>
                <p className="text-sm font-bold text-[#6ea35a]">{friend.status}</p>
              </div>
            </div>
            <h3 className="mt-4 text-sm font-extrabold text-[#7a6b78]">
              Recent kindnesses
            </h3>
            {friend.notes.length > 0 ? (
              <ul className="mt-2 space-y-2">
                {friend.notes.map((note) => (
                  <li
                    key={note.id}
                    className="rounded-2xl bg-white/80 px-3 py-2"
                  >
                    <p className="text-sm font-semibold">{note.text}</p>
                    <p className="mt-1 text-xs font-bold text-[#7a6b78]">{note.when}</p>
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
      ) : null}
    </AnimatePresence>
  )
}
