import { AnimatePresence, motion } from 'motion/react'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { MeadowCamera } from '../../data/types'
import {
  placeAnchoredPopup,
  type PopupPrefer,
} from '../../scene/popupPosition'
import { worldToScreen } from '../../scene/sceneLayout'
import { SoftPanel } from '../ui/SoftPanel'

type AnchoredPopupProps = {
  open: boolean
  camera: MeadowCamera | null
  worldX: number
  worldY: number
  worldHeight?: number
  prefer?: PopupPrefer
  widthClassName?: string
  labelledBy: string
  tone?: 'speech' | 'menu'
  onClose: () => void
  children: ReactNode
}

export function AnchoredPopup({
  open,
  camera,
  worldX,
  worldY,
  worldHeight = 0,
  prefer = 'above',
  widthClassName = 'w-[min(20rem,calc(100vw-1.5rem))]',
  labelledBy,
  tone = 'speech',
  onClose,
  children,
}: AnchoredPopupProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 280, height: 220 })

  useLayoutEffect(() => {
    if (!open) return
    const node = panelRef.current
    if (!node) return

    const update = () => {
      setSize({
        width: node.offsetWidth,
        height: node.offsetHeight,
      })
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [open, children])

  const layout =
    camera && open
      ? placeAnchoredPopup({
          ...anchorPoint(camera, worldX, worldY, worldHeight),
          popupWidth: size.width,
          popupHeight: size.height,
          viewportWidth: camera.viewportWidth,
          viewportHeight: camera.viewportHeight,
          prefer,
        })
      : null

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="absolute inset-0 z-30"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            className={`absolute ${widthClassName}`}
            style={
              layout
                ? { left: layout.left, top: layout.top }
                : { left: 12, top: 112 }
            }
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            onClick={(event) => event.stopPropagation()}
          >
            {layout ? <PopupPointer layout={layout} tone={tone} /> : null}
            <SoftPanel
              variant={tone}
              className={`relative flex max-h-[min(28rem,calc(100dvh-11rem))] min-h-0 flex-col overflow-hidden ${
                tone === 'menu' ? 'p-3' : 'p-4'
              }`}
            >
              {children}
            </SoftPanel>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

function anchorPoint(
  camera: MeadowCamera,
  worldX: number,
  worldY: number,
  worldHeight: number,
) {
  const feet = worldToScreen(worldX, worldY, camera)
  return {
    anchorX: feet.x,
    anchorY: feet.y - worldHeight * camera.scale,
  }
}

function PopupPointer({
  layout,
  tone,
}: {
  layout: {
    pointerSide: 'top' | 'right' | 'bottom' | 'left'
    pointerOffset: number
  }
  tone: 'speech' | 'menu'
}) {
  const base =
    tone === 'speech'
      ? 'pointer-events-none absolute h-3 w-3 rotate-45 border border-blush/80 bg-panel/96'
      : 'pointer-events-none absolute h-3 w-3 rotate-45 border border-earth/25 bg-panel/96'

  if (layout.pointerSide === 'bottom') {
    return (
      <span
        className={`${base} border-t-0 border-l-0`}
        style={{ left: layout.pointerOffset - 6, bottom: -6 }}
      />
    )
  }
  if (layout.pointerSide === 'top') {
    return (
      <span
        className={`${base} border-b-0 border-r-0`}
        style={{ left: layout.pointerOffset - 6, top: -6 }}
      />
    )
  }
  if (layout.pointerSide === 'left') {
    return (
      <span
        className={`${base} border-t-0 border-r-0`}
        style={{ top: layout.pointerOffset - 6, left: -6 }}
      />
    )
  }
  return (
    <span
      className={`${base} border-b-0 border-l-0`}
      style={{ top: layout.pointerOffset - 6, right: -6 }}
    />
  )
}
