type PlacementMarkerProps = {
  x: number
  y: number
  worldScale: number
  selected?: boolean
  onSelect: () => void
}

export function PlacementMarker({
  x,
  y,
  worldScale,
  selected = false,
  onSelect,
}: PlacementMarkerProps) {
  const size = Math.max(28, 36 * worldScale)

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label="Place decoration here"
      className="absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-0 bg-transparent p-0"
      style={{
        width: size,
        height: size,
        left: x * worldScale,
        top: y * worldScale,
        zIndex: 4000,
      }}
    >
      <span
        className={`block rounded-full border-2 ${
          selected
            ? 'h-4 w-4 border-[#7056ad] bg-[#efe8fb] shadow-[0_0_0_6px_rgba(139,114,196,0.22)]'
            : 'h-3.5 w-3.5 border-[#8b72c4]/80 bg-[#fffaf3]/85'
        }`}
      />
    </button>
  )
}
