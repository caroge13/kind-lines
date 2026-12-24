import { describe, expect, it } from 'vitest'
import { placeAnchoredPopup } from './popupPosition'
import { worldToScreen } from './sceneLayout'

describe('worldToScreen', () => {
  it('applies camera pan and scale', () => {
    expect(
      worldToScreen(100, 50, { panX: 20, panY: -10, scale: 2 }),
    ).toEqual({ x: 220, y: 90 })
  })
})

describe('placeAnchoredPopup', () => {
  it('prefers placing a friend card above the avatar', () => {
    const layout = placeAnchoredPopup({
      anchorX: 400,
      anchorY: 360,
      popupWidth: 280,
      popupHeight: 180,
      viewportWidth: 900,
      viewportHeight: 700,
      prefer: 'above',
    })

    expect(layout.top + 180).toBeLessThanOrEqual(360)
    expect(layout.pointerSide).toBe('bottom')
  })

  it('keeps the popup inside the viewport near an edge', () => {
    const layout = placeAnchoredPopup({
      anchorX: 40,
      anchorY: 120,
      popupWidth: 280,
      popupHeight: 200,
      viewportWidth: 360,
      viewportHeight: 640,
      prefer: 'above',
    })

    expect(layout.left).toBeGreaterThanOrEqual(12)
    expect(layout.left + 280).toBeLessThanOrEqual(348)
    expect(layout.top).toBeGreaterThanOrEqual(88)
    expect(layout.top + 200).toBeLessThanOrEqual(544)
  })
})
