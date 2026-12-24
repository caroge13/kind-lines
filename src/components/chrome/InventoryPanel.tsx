import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import {
  chooseCopiesToDelete,
  chooseCopiesToPlace,
  clampQuantity,
  groupInventory,
  type InventoryStack,
} from '../../data/inventory'
import type { CatalogDecoration, OwnedDecoration } from '../../data/worldTypes'
import { getSprite } from '../../scene/assets'
import { SoftPanel } from '../ui/SoftPanel'

type InventoryPanelProps = {
  open: boolean
  seeds: number
  catalog: CatalogDecoration[]
  inventory: OwnedDecoration[]
  busyItemId?: string | null
  busy?: boolean
  message?: string | null
  error?: string | null
  shopReady: boolean
  onClose: () => void
  onBuy: (itemId: string) => Promise<boolean>
  onPlace: (ownedIds: string[]) => void
  onLocate: (ownedId: string) => void
  onPutAway: (ownedId: string) => void
  onMove: (ownedId: string) => void
  onDelete: (ownedIds: string[]) => Promise<boolean>
}

export function InventoryPanel({
  open,
  seeds,
  catalog,
  inventory,
  busyItemId = null,
  busy = false,
  message = null,
  error = null,
  shopReady,
  onClose,
  onBuy,
  onPlace,
  onLocate,
  onPutAway,
  onMove,
  onDelete,
}: InventoryPanelProps) {
  const [tab, setTab] = useState<'shop' | 'items'>('shop')
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null)
  const [placeCount, setPlaceCount] = useState(1)
  const [deleteCount, setDeleteCount] = useState(1)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const stacks = useMemo(() => groupInventory(inventory), [inventory])
  const selected = stacks.find((stack) => stack.itemId === selectedItemId) ?? null
  const canAffordAny = catalog.some((item) => seeds >= item.price)

  if (!open && confirmDelete) {
    setConfirmDelete(false)
  }

  const selectStack = (stack: InventoryStack) => {
    setSelectedItemId(stack.itemId)
    setPlaceCount(1)
    setDeleteCount(1)
    setConfirmDelete(false)
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="kl-overlay absolute inset-0 z-30 flex items-start justify-end p-3 pt-20 sm:p-4 sm:pt-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ y: -8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -8, opacity: 0 }}
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[min(38rem,calc(100vh-6.5rem))] w-full max-w-md flex-col"
          >
            <SoftPanel variant="inventory" className="relative flex min-h-0 flex-1 flex-col p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-extrabold">Inventory</h2>
                  <p className="mt-1 text-sm font-semibold text-ink-soft">
                    {seeds} seeds
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close inventory"
                  className="text-lg font-bold text-ink-soft"
                >
                  ×
                </button>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTab('shop')
                    setConfirmDelete(false)
                  }}
                  className={tab === 'shop' ? 'kl-tab kl-tab-active' : 'kl-tab'}
                >
                  Shop
                </button>
                <button
                  type="button"
                  onClick={() => setTab('items')}
                  className={tab === 'items' ? 'kl-tab kl-tab-active' : 'kl-tab'}
                >
                  My Items
                </button>
              </div>

              <div className="mt-3 min-h-0 flex-1 overflow-y-auto pr-1">
                {!shopReady ? (
                  <p className="text-sm font-semibold text-ink-soft">
                    The garden shop is not ready yet. Please try again after setup.
                  </p>
                ) : tab === 'shop' ? (
                  <ul className="space-y-2">
                    {catalog.map((item) => {
                      const affordable = seeds >= item.price
                      const sprite = getSprite(item.assetKey)
                      return (
                        <li
                          key={item.id}
                          className="kl-slot flex items-center gap-3 rounded-2xl px-2.5 py-2"
                        >
                          <img
                            src={sprite.src}
                            alt=""
                            className="h-12 w-12 object-contain"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-extrabold">{item.name}</p>
                            <p className="text-xs font-bold text-ink-soft">
                              {item.price} seeds
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={!affordable || busyItemId !== null || busy}
                            onClick={() => {
                              void onBuy(item.id).then((bought) => {
                                if (bought) {
                                  setTab('items')
                                  setSelectedItemId(item.id)
                                  setPlaceCount(1)
                                  setDeleteCount(1)
                                }
                              })
                            }}
                            className="kl-btn-soft px-3 py-1.5 text-xs"
                          >
                            {busyItemId === item.id
                              ? 'Buying…'
                              : affordable
                                ? 'Buy'
                                : 'Need seeds'}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                ) : stacks.length === 0 ? (
                  <p className="text-sm font-semibold text-ink-soft">
                    You haven't collected any little treasures yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {stacks.map((stack) => {
                        const sprite = getSprite(stack.assetKey)
                        const selectedStack = stack.itemId === selectedItemId
                        return (
                          <button
                            key={stack.itemId}
                            type="button"
                            onClick={() => selectStack(stack)}
                            className={`relative flex min-h-[5.5rem] flex-col items-center justify-end rounded-2xl px-1.5 py-2 ${
                              selectedStack ? 'kl-slot-selected' : 'kl-slot hover:bg-panel'
                            }`}
                          >
                            <img
                              src={sprite.src}
                              alt=""
                              className="h-12 w-12 object-contain"
                            />
                            <span className="mt-1 line-clamp-2 text-center text-[11px] font-extrabold leading-tight">
                              {stack.name}
                            </span>
                            <span className="absolute top-1.5 right-1.5 rounded-full bg-panel px-1.5 py-0.5 text-[10px] font-extrabold text-moss shadow-sm">
                              ×{stack.total}
                            </span>
                          </button>
                        )
                      })}
                    </div>

                    {selected ? (
                      <StackDetails
                        stack={selected}
                        placeCount={placeCount}
                        deleteCount={deleteCount}
                        busy={busy}
                        onPlaceCount={setPlaceCount}
                        onDeleteCount={setDeleteCount}
                        onPlace={() =>
                          onPlace(chooseCopiesToPlace(selected, placeCount))
                        }
                        onLocate={onLocate}
                        onPutAway={onPutAway}
                        onMove={onMove}
                        onAskDelete={() => setConfirmDelete(true)}
                      />
                    ) : (
                      <p className="text-sm font-semibold text-ink-soft">
                        Choose a treasure to see what you can do with it.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {tab === 'shop' && catalog.length > 0 && !canAffordAny ? (
                <p className="mt-2 text-xs font-semibold text-ink-soft">
                  A few more seeds and this one's yours!
                </p>
              ) : null}
              {message ? (
                <p className="mt-2 text-xs font-bold text-sage">{message}</p>
              ) : null}
              {error ? (
                <p className="mt-2 text-xs font-semibold text-danger">{error}</p>
              ) : null}

              {confirmDelete && selected ? (
                <div className="kl-overlay-strong absolute inset-0 z-10 flex items-end rounded-[28px] p-3 sm:items-center">
                  <div className="w-full rounded-[22px] border border-blush/50 bg-panel p-4 shadow-lg">
                    <h3 className="text-base font-extrabold">
                      Let this little treasure go?
                    </h3>
                    <p className="mt-2 text-sm font-semibold text-ink-soft">
                      {deleteCount > 1
                        ? `These ${deleteCount} items will disappear from your garden and inventory. Your seeds won't be refunded.`
                        : "This item will disappear from your garden and inventory. Your seeds won't be refunded."}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="kl-btn-secondary flex-1"
                      >
                        Keep it
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          const ids = chooseCopiesToDelete(selected, deleteCount)
                          void onDelete(ids).then((deleted) => {
                            if (deleted) {
                              setConfirmDelete(false)
                              setDeleteCount(1)
                            }
                          })
                        }}
                        className="kl-btn-danger flex-1"
                      >
                        {busy ? 'Letting go…' : 'Let it go'}
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </SoftPanel>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

function StackDetails({
  stack,
  placeCount,
  deleteCount,
  busy,
  onPlaceCount,
  onDeleteCount,
  onPlace,
  onLocate,
  onPutAway,
  onMove,
  onAskDelete,
}: {
  stack: InventoryStack
  placeCount: number
  deleteCount: number
  busy: boolean
  onPlaceCount: (value: number) => void
  onDeleteCount: (value: number) => void
  onPlace: () => void
  onLocate: (ownedId: string) => void
  onPutAway: (ownedId: string) => void
  onMove: (ownedId: string) => void
  onAskDelete: () => void
}) {
  const sprite = getSprite(stack.assetKey)
  const safePlace = clampQuantity(placeCount, Math.max(stack.available.length, 1))
  const safeDelete = clampQuantity(deleteCount, stack.total)

  return (
    <div className="rounded-2xl border border-beige/80 bg-cream/80 p-3">
      <div className="flex items-center gap-3">
        <img src={sprite.src} alt="" className="h-14 w-14 object-contain" />
        <div>
          <p className="text-sm font-extrabold">{stack.name}</p>
          <p className="text-xs font-bold text-ink-soft">
            {stack.total} owned · {stack.placed.length} placed ·{' '}
            {stack.available.length} ready
          </p>
        </div>
      </div>

      {stack.available.length > 0 ? (
        <div className="mt-3">
          {stack.available.length > 1 ? (
            <QuantityRow
              label={`Place: ${safePlace} of ${stack.available.length} available`}
              value={safePlace}
              max={stack.available.length}
              onChange={onPlaceCount}
            />
          ) : null}
          <button
            type="button"
            disabled={busy}
            onClick={onPlace}
            className="kl-btn-soft mt-2 w-full"
          >
            Place
          </button>
        </div>
      ) : null}

      {stack.placed.length > 0 ? (
        <div className="mt-3 space-y-2">
          <p className="text-xs font-extrabold text-ink-soft">In the meadow</p>
          {stack.placed.map((item, index) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-2xl bg-beige/55 px-2.5 py-2"
            >
              <p className="text-xs font-bold text-ink">
                {stack.name} {stack.placed.length > 1 ? index + 1 : ''}
              </p>
              <div className="flex gap-1">
                <TinyButton onClick={() => onLocate(item.id)}>Find</TinyButton>
                <TinyButton onClick={() => onMove(item.id)}>Move</TinyButton>
                <TinyButton onClick={() => onPutAway(item.id)}>Put away</TinyButton>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <div className="mt-3">
        {stack.total > 1 ? (
          <QuantityRow
            label={`Let go: ${safeDelete} of ${stack.total}`}
            value={safeDelete}
            max={stack.total}
            onChange={onDeleteCount}
          />
        ) : null}
        <button
          type="button"
          disabled={busy}
          onClick={onAskDelete}
          className="kl-btn-danger mt-2 w-full"
        >
          Delete
        </button>
      </div>
    </div>
  )
}

function QuantityRow({
  label,
  value,
  max,
  onChange,
}: {
  label: string
  value: number
  max: number
  onChange: (value: number) => void
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <p className="text-xs font-bold text-ink-soft">{label}</p>
      <div className="flex items-center gap-1">
        <TinyButton
          disabled={value <= 1}
          onClick={() => onChange(clampQuantity(value - 1, max))}
        >
          −
        </TinyButton>
        <span className="min-w-6 text-center text-sm font-extrabold">{value}</span>
        <TinyButton
          disabled={value >= max}
          onClick={() => onChange(clampQuantity(value + 1, max))}
        >
          +
        </TinyButton>
      </div>
    </div>
  )
}

function TinyButton({
  children,
  disabled = false,
  onClick,
}: {
  children: string
  disabled?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="kl-btn-soft px-2 py-1 text-[11px]"
    >
      {children}
    </button>
  )
}
