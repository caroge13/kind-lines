import type { MeadowCamera } from '../../data/types'
import type { PlacedDecoration } from '../../data/worldTypes'
import { getSprite } from '../../scene/assets'
import { AnchoredPopup } from './AnchoredPopup'

type InspectedDecoration = Pick<
  PlacedDecoration,
  'id' | 'name' | 'assetKey' | 'scale' | 'x' | 'y'
> & {
  ownerNickname?: string
}

type DecorationPanelProps = {
  decoration: InspectedDecoration | null
  camera: MeadowCamera | null
  owned: boolean
  busy?: boolean
  interactLabel?: string | null
  onClose: () => void
  onMove: () => void
  onPutAway: () => void
  onInteract?: () => void
}

export function DecorationPanel({
  decoration,
  camera,
  owned,
  busy = false,
  interactLabel = null,
  onClose,
  onMove,
  onPutAway,
  onInteract,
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
      widthClassName="w-[min(18.75rem,calc(100vw-1.5rem))]"
      labelledBy="decoration-title"
      tone="menu"
      onClose={onClose}
    >
      {decoration ? (
        <>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="decoration-title" className="text-base font-extrabold">
                {decoration.name}
              </h2>
              <p className="mt-1 text-sm font-semibold text-ink-soft">
                {owned
                  ? 'Your little meadow treasure'
                  : decoration.ownerNickname
                    ? `Placed by ${decoration.ownerNickname}`
                    : 'A quiet meadow fixture'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close decoration"
              className="text-lg font-bold text-ink-soft"
            >
              ×
            </button>
          </div>
          {interactLabel && onInteract ? (
            <button
              type="button"
              disabled={busy}
              onClick={onInteract}
              className="kl-btn-soft mt-3 w-full"
            >
              {interactLabel}
            </button>
          ) : null}
          {owned ? (
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={onMove}
                className="kl-btn-soft flex-1 whitespace-nowrap"
              >
                Move
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={onPutAway}
                className="kl-btn-secondary flex-1 whitespace-nowrap"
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
