import type { SpriteAsset } from './assets'

type SceneObjectProps = {
  asset: SpriteAsset
  x: number
  y: number
  worldScale: number
  scale?: number
  zIndex?: number
  alt?: string
}

/** Places a sprite so its ground-contact anchor sits on the world point. */
export function SceneObject({
  asset,
  x,
  y,
  worldScale,
  scale = 1,
  zIndex,
  alt = '',
}: SceneObjectProps) {
  const width = asset.width * scale * worldScale
  const height = asset.height * scale * worldScale

  return (
    <img
      src={asset.src}
      alt={alt}
      draggable={false}
      className="pointer-events-none absolute max-w-none select-none"
      style={{
        width,
        height,
        left: x * worldScale - width * asset.anchorX,
        top: y * worldScale - height * asset.anchorY,
        zIndex,
      }}
    />
  )
}
