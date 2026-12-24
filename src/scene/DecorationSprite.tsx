import type { SpriteAsset } from './assets'

type DecorationSpriteProps = {
  asset: SpriteAsset
  x: number
  y: number
  worldScale: number
  scale?: number
  zIndex?: number
  opacity?: number
  interactive?: boolean
  selected?: boolean
  settling?: boolean
  sway?: boolean
  label?: string
  onSelect?: () => void
}

/** Places a sprite so its ground-contact anchor sits on the world point. */
export function DecorationSprite({
  asset,
  x,
  y,
  worldScale,
  scale = 1,
  zIndex,
  opacity = 1,
  interactive = false,
  selected = false,
  settling = false,
  sway = false,
  label,
  onSelect,
}: DecorationSpriteProps) {
  const width = asset.width * scale * worldScale
  const height = asset.height * scale * worldScale
  const style = {
    width,
    height,
    left: x * worldScale - width * asset.anchorX,
    top: y * worldScale - height * asset.anchorY,
    zIndex,
    opacity,
  }

  const image = (
    <img
      src={asset.src}
      alt=""
      draggable={false}
      className={`h-full w-full max-w-none select-none ${
        selected ? 'drop-shadow-[0_0_10px_rgba(111,139,92,0.5)]' : ''
      } ${settling ? 'animate-[kind-settle_420ms_ease-out]' : ''} ${
        sway ? 'kl-sway' : ''
      }`}
    />
  )

  if (!interactive) {
    return (
      <div className="pointer-events-none absolute" style={style}>
        {image}
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={label}
      className="absolute border-0 bg-transparent p-0"
      style={style}
    >
      {image}
    </button>
  )
}
