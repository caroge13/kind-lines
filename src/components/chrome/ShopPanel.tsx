import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { getSprite } from '../../scene/assets'
import type { CatalogDecoration, OwnedDecoration } from '../../data/worldTypes'
import { SoftPanel } from '../ui/SoftPanel'

type ShopPanelProps = {
  open: boolean
  seeds: number
  catalog: CatalogDecoration[]
  inventory: OwnedDecoration[]
  busyItemId?: string | null
  message?: string | null
  error?: string | null
  shopReady: boolean
  onClose: () => void
  onBuy: (itemId: string) => Promise<boolean>
  onPlace: (ownedId: string) => void
  onLocate: (ownedId: string) => void
  onPutAway: (ownedId: string) => void
}

export function ShopPanel({
  open,
  seeds,
  catalog,
  inventory,
  busyItemId = null,
  message = null,
  error = null,
  shopReady,
  onClose,
  onBuy,
  onPlace,
  onLocate,
  onPutAway,
}: ShopPanelProps) {
  const [tab, setTab] = useState<'shop' | 'items'>('shop')
  const canAffordAny = catalog.some((item) => seeds >= item.price)

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="absolute inset-0 z-30 flex items-start justify-end bg-[#4a3d55]/10 p-3 pt-20 sm:p-4 sm:pt-20"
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
            className="flex max-h-[min(34rem,calc(100vh-6.5rem))] w-full max-w-sm flex-col"
          >
            <SoftPanel className="flex min-h-0 flex-1 flex-col p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-extrabold">Garden shop</h2>
                  <p className="mt-1 text-sm font-semibold text-[#7a6b78]">
                    {seeds} seeds
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close shop"
                  className="text-lg font-bold text-[#7a6b78]"
                >
                  ×
                </button>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTab('shop')}
                  className={`rounded-full px-3 py-2 text-sm font-extrabold ${
                    tab === 'shop'
                      ? 'bg-[#efe8fb] text-[#7056ad]'
                      : 'bg-[#f3eee4] text-[#4a3d55]'
                  }`}
                >
                  Shop
                </button>
                <button
                  type="button"
                  onClick={() => setTab('items')}
                  className={`rounded-full px-3 py-2 text-sm font-extrabold ${
                    tab === 'items'
                      ? 'bg-[#efe8fb] text-[#7056ad]'
                      : 'bg-[#f3eee4] text-[#4a3d55]'
                  }`}
                >
                  My Items
                </button>
              </div>

              <div className="mt-3 min-h-0 flex-1 overflow-y-auto pr-1">
                {!shopReady ? (
                  <p className="text-sm font-semibold text-[#7a6b78]">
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
                          className="flex items-center gap-3 rounded-2xl bg-white/70 px-2.5 py-2"
                        >
                          <img
                            src={sprite.src}
                            alt=""
                            className="h-12 w-12 object-contain"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-extrabold">{item.name}</p>
                            <p className="text-xs font-bold text-[#7a6b78]">
                              {item.price} seeds
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={!affordable || busyItemId !== null}
                            onClick={() => {
                              void onBuy(item.id).then((bought) => {
                                if (bought) setTab('items')
                              })
                            }}
                            className="rounded-full bg-[#efe8fb] px-3 py-1.5 text-xs font-extrabold text-[#7056ad] disabled:opacity-55"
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
                ) : inventory.length === 0 ? (
                  <p className="text-sm font-semibold text-[#7a6b78]">
                    You haven't collected any little treasures yet.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {inventory.map((item) => {
                      const sprite = getSprite(item.assetKey)
                      const placed = Boolean(item.slotId)
                      return (
                        <li
                          key={item.id}
                          className="flex items-center gap-3 rounded-2xl bg-white/70 px-2.5 py-2"
                        >
                          <img
                            src={sprite.src}
                            alt=""
                            className="h-12 w-12 object-contain"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-extrabold">{item.name}</p>
                            <p className="text-xs font-bold text-[#7a6b78]">
                              {placed ? 'In the meadow' : 'Ready to place'}
                            </p>
                          </div>
                          {placed ? (
                            <div className="flex flex-col gap-1">
                              <button
                                type="button"
                                onClick={() => onLocate(item.id)}
                                className="rounded-full bg-[#efe8fb] px-3 py-1 text-xs font-extrabold text-[#7056ad]"
                              >
                                Find
                              </button>
                              <button
                                type="button"
                                onClick={() => onPutAway(item.id)}
                                className="rounded-full bg-[#f3eee4] px-3 py-1 text-xs font-extrabold text-[#4a3d55]"
                              >
                                Put away
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onPlace(item.id)}
                              className="rounded-full bg-[#efe8fb] px-3 py-1.5 text-xs font-extrabold text-[#7056ad]"
                            >
                              Place
                            </button>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>

              {tab === 'shop' && catalog.length > 0 && !canAffordAny ? (
                <p className="mt-2 text-xs font-semibold text-[#7a6b78]">
                  A few more seeds and this one's yours!
                </p>
              ) : null}
              {message ? (
                <p className="mt-2 text-xs font-bold text-[#6ea35a]">{message}</p>
              ) : null}
              {error ? (
                <p className="mt-2 text-xs font-semibold text-[#9a4d5c]">{error}</p>
              ) : null}
            </SoftPanel>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
