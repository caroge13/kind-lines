import { useEffect, useRef } from 'react'
import type { Friend, MeadowCamera } from '../../data/types'
import { getCharacterSprite } from '../../scene/assets'
import { AnchoredPopup } from './AnchoredPopup'

type FriendProfilePanelProps = {
  friend: Friend | null
  camera: MeadowCamera | null
  onClose: () => void
}

export function FriendProfilePanel({
  friend,
  camera,
  onClose,
}: FriendProfilePanelProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (friend) closeRef.current?.focus()
  }, [friend])

  const worldHeight =
    friend?.pose === 'rest' || friend?.pose === 'sit' ? 118 : 132

  return (
    <AnchoredPopup
      open={Boolean(friend)}
      camera={camera}
      worldX={friend?.x ?? 0}
      worldY={friend?.y ?? 0}
      worldHeight={worldHeight}
      prefer="above"
      labelledBy="friend-notes-title"
      onClose={onClose}
    >
      {friend ? (
        <>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close friend notes"
            className="absolute top-3 right-3 text-lg font-bold text-ink-soft"
          >
            ×
          </button>
          <div className="flex items-center gap-3 pr-6">
            <img
              src={
                getCharacterSprite(friend.characterKey, friend.pose, friend.id)
                  .src
              }
              alt=""
              className="h-14 w-14 object-contain object-bottom"
            />
            <div>
              <h2 id="friend-notes-title" className="text-lg font-extrabold">
                {friend.name}
              </h2>
              <p
                className={`text-sm font-bold ${
                  friend.pose === 'rest' ? 'text-ink-soft' : 'text-sage'
                }`}
              >
                {friend.status}
              </p>
            </div>
          </div>
          <h3 className="mt-4 text-sm font-extrabold text-ink-soft">
            Recent kindnesses
          </h3>
          {friend.notes.length > 0 ? (
            <ul className="mt-2 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
              {friend.notes.map((note) => (
                <li
                  key={note.id}
                  className="rounded-2xl border border-blush/35 bg-blush-wash/55 px-3 py-2"
                >
                  <p className="break-words text-sm font-semibold">{note.text}</p>
                  <p className="mt-1 text-xs font-bold text-ink-soft">
                    {note.when}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm font-semibold text-ink-soft">
              No notes yet. Quiet steps still help the path grow.
            </p>
          )}
        </>
      ) : null}
    </AnchoredPopup>
  )
}
