export type PopupPrefer = 'above' | 'beside'

export type AnchoredPopupLayout = {
  left: number
  top: number
  pointerSide: 'top' | 'right' | 'bottom' | 'left'
  pointerOffset: number
}

type PlaceAnchoredPopupArgs = {
  anchorX: number
  anchorY: number
  popupWidth: number
  popupHeight: number
  viewportWidth: number
  viewportHeight: number
  prefer?: PopupPrefer
  padding?: number
  avoidTop?: number
  avoidBottom?: number
}

export function placeAnchoredPopup({
  anchorX,
  anchorY,
  popupWidth,
  popupHeight,
  viewportWidth,
  viewportHeight,
  prefer = 'above',
  padding = 12,
  avoidTop = 88,
  avoidBottom = 96,
}: PlaceAnchoredPopupArgs): AnchoredPopupLayout {
  const minLeft = padding
  const maxLeft = Math.max(padding, viewportWidth - popupWidth - padding)
  const minTop = Math.max(padding, avoidTop)
  const maxTop = Math.max(minTop, viewportHeight - popupHeight - avoidBottom)

  const candidates =
    prefer === 'beside'
      ? besideCandidates(anchorX, anchorY, popupWidth, popupHeight)
      : aboveCandidates(anchorX, anchorY, popupWidth, popupHeight)

  const chosen =
    candidates.find((candidate) =>
      fits(candidate, minLeft, maxLeft, minTop, maxTop),
    ) ?? candidates[0]

  const left = clamp(chosen.left, minLeft, maxLeft)
  const top = clamp(chosen.top, minTop, maxTop)
  const pointer = pointerFor(chosen.pointerSide, anchorX, anchorY, left, top, popupWidth, popupHeight)

  return {
    left,
    top,
    pointerSide: pointer.side,
    pointerOffset: pointer.offset,
  }
}

function aboveCandidates(
  anchorX: number,
  anchorY: number,
  popupWidth: number,
  popupHeight: number,
) {
  return [
    {
      left: anchorX - popupWidth / 2,
      top: anchorY - popupHeight - 14,
      pointerSide: 'bottom' as const,
    },
    {
      left: anchorX + 18,
      top: anchorY - popupHeight * 0.35,
      pointerSide: 'left' as const,
    },
    {
      left: anchorX - popupWidth - 18,
      top: anchorY - popupHeight * 0.35,
      pointerSide: 'right' as const,
    },
    {
      left: anchorX - popupWidth / 2,
      top: anchorY + 18,
      pointerSide: 'top' as const,
    },
  ]
}

function besideCandidates(
  anchorX: number,
  anchorY: number,
  popupWidth: number,
  popupHeight: number,
) {
  return [
    {
      left: anchorX + 16,
      top: anchorY - popupHeight / 2,
      pointerSide: 'left' as const,
    },
    {
      left: anchorX - popupWidth - 16,
      top: anchorY - popupHeight / 2,
      pointerSide: 'right' as const,
    },
    {
      left: anchorX - popupWidth / 2,
      top: anchorY - popupHeight - 12,
      pointerSide: 'bottom' as const,
    },
    {
      left: anchorX - popupWidth / 2,
      top: anchorY + 16,
      pointerSide: 'top' as const,
    },
  ]
}

function fits(
  candidate: { left: number; top: number },
  minLeft: number,
  maxLeft: number,
  minTop: number,
  maxTop: number,
) {
  return (
    candidate.left >= minLeft &&
    candidate.left <= maxLeft &&
    candidate.top >= minTop &&
    candidate.top <= maxTop
  )
}

function pointerFor(
  side: AnchoredPopupLayout['pointerSide'],
  anchorX: number,
  anchorY: number,
  left: number,
  top: number,
  popupWidth: number,
  popupHeight: number,
) {
  if (side === 'bottom' || side === 'top') {
    return {
      side,
      offset: clamp(anchorX - left, 18, popupWidth - 18),
    }
  }
  return {
    side,
    offset: clamp(anchorY - top, 18, popupHeight - 18),
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}
