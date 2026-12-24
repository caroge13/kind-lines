import type { MeadowCamera } from '../../data/types'
import type { PlacedDecoration } from '../../data/worldTypes'
import { getSprite } from '../../scene/assets'
import { AnchoredPopup } from './AnchoredPopup'

type DecorationPanelProps = {
  decoration: PlacedDecoration | null
  camera: MeadowCamera | null
  owned: boolean
  busy?: boolean
  onClose: () => void
  onMove: () => void
  onPutAway: () => void
}

export function DecorationPanel({
  decoration,
  camera,
  owned,
  busy = false,
  onClose,
  onMove,
  onPutAway,
}: DecorationPanelProps) {
  const sprite = decoration ? getSprite(decoration.assetKey) : null
  const worldHeight =
    decoration && sprite ? sprite.height * decoration.scale * 0.72 : 0

  return (
    <AnchoredPopup
      open={Boolean(decoration)}
      camera={camera}
      worldX={decoration?.x ?? 0}
      worldY={decoration?.y ?? 0}
      worldHeight={worldHeight}
      prefer="beside"
      widthClassName="w-[min(16.5rem,calc(100vw-1.5rem))]"
      labelledBy="decoration-title"
      onClose={onClose}
    >
      {decoration ? (
        <>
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
        </>
      ) : null}
    </AnchoredPopup>
  )
}
