import type { OwnedDecoration } from './worldTypes'

export type InventoryStack = {
  itemId: string
  name: string
  assetKey: string
  scale: number
  sizeClass: OwnedDecoration['sizeClass']
  items: OwnedDecoration[]
  total: number
  placed: OwnedDecoration[]
  available: OwnedDecoration[]
}

export function groupInventory(inventory: OwnedDecoration[]): InventoryStack[] {
  const stacks = new Map<string, InventoryStack>()

  for (const item of inventory) {
    const existing = stacks.get(item.itemId)
    if (existing) {
      existing.items.push(item)
      continue
    }

    stacks.set(item.itemId, {
      itemId: item.itemId,
      name: item.name,
      assetKey: item.assetKey,
      scale: item.scale,
      sizeClass: item.sizeClass,
      items: [item],
      total: 0,
      placed: [],
      available: [],
    })
  }

  return [...stacks.values()]
    .map((stack) => {
      const placed = stack.items.filter((item) => item.slotId)
      const available = stack.items.filter((item) => !item.slotId)
      return {
        ...stack,
        total: stack.items.length,
        placed,
        available,
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function chooseCopiesToPlace(
  stack: InventoryStack,
  quantity: number,
) {
  const count = clampQuantity(quantity, stack.available.length)
  return stack.available.slice(0, count).map((item) => item.id)
}

export function chooseCopiesToDelete(
  stack: InventoryStack,
  quantity: number,
) {
  const count = clampQuantity(quantity, stack.total)
  const ordered = [...stack.available, ...stack.placed]
  return ordered.slice(0, count).map((item) => item.id)
}

export function clampQuantity(quantity: number, max: number) {
  if (max <= 0) return 0
  if (!Number.isFinite(quantity)) return 1
  return Math.min(max, Math.max(1, Math.floor(quantity)))
}
