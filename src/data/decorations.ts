import type { DecorationSizeClass } from './worldTypes'

export const DECORATION_SIZE_RANK: Record<DecorationSizeClass, number> = {
  small: 1,
  medium: 2,
  large: 3,
}

export type DecorationCatalogItem = {
  id: string
  name: string
  price: number
  assetKey: string
  scale: number
  sizeClass: DecorationSizeClass
}

export type DecorationSlot = {
  id: string
  x: number
  y: number
  sizeClass: DecorationSizeClass
}

/** Display mirror of the Supabase catalogue. Purchases always use the server price. */
export const DECORATION_CATALOG: DecorationCatalogItem[] = [
  {
    id: 'mushroom',
    name: 'Mushroom',
    price: 12,
    assetKey: 'decorations/mushroom',
    scale: 0.28,
    sizeClass: 'small',
  },
  {
    id: 'watering-can',
    name: 'Watering can',
    price: 18,
    assetKey: 'decorations/watering-can',
    scale: 0.2,
    sizeClass: 'small',
  },
  {
    id: 'potted-plant',
    name: 'Potted plant',
    price: 24,
    assetKey: 'decorations/potted-plant',
    scale: 0.2,
    sizeClass: 'medium',
  },
  {
    id: 'lantern',
    name: 'Garden lantern',
    price: 36,
    assetKey: 'decorations/lantern',
    scale: 0.22,
    sizeClass: 'medium',
  },
  {
    id: 'fence',
    name: 'Fence',
    price: 48,
    assetKey: 'decorations/fence',
    scale: 0.22,
    sizeClass: 'large',
  },
  {
    id: 'bench',
    name: 'Wooden bench',
    price: 60,
    assetKey: 'decorations/bench',
    scale: 0.28,
    sizeClass: 'large',
  },
  {
    id: 'lavender',
    name: 'Lavender',
    price: 14,
    assetKey: 'decorations/lavender',
    scale: 0.52,
    sizeClass: 'small',
  },
  {
    id: 'flowers-pink',
    name: 'Pink flowers',
    price: 14,
    assetKey: 'vegetation/flowers-pink',
    scale: 0.21,
    sizeClass: 'small',
  },
  {
    id: 'flowers-white',
    name: 'White flowers',
    price: 14,
    assetKey: 'vegetation/flowers-white',
    scale: 0.22,
    sizeClass: 'small',
  },
  {
    id: 'sunflower',
    name: 'Sunflower',
    price: 16,
    assetKey: 'decorations/sunflower',
    scale: 0.5,
    sizeClass: 'small',
  },
  {
    id: 'mossy-rock',
    name: 'Mossy rock',
    price: 16,
    assetKey: 'decorations/mossy-rock',
    scale: 0.5,
    sizeClass: 'small',
  },
  {
    id: 'hydrangea',
    name: 'Hydrangea',
    price: 18,
    assetKey: 'decorations/hydrangea',
    scale: 0.58,
    sizeClass: 'medium',
  },
  {
    id: 'garden-signpost',
    name: 'Garden signpost',
    price: 22,
    assetKey: 'decorations/garden-signpost',
    scale: 0.66,
    sizeClass: 'medium',
  },
  {
    id: 'flowering-shrub',
    name: 'Flowering shrub',
    price: 26,
    assetKey: 'decorations/flowering-shrub',
    scale: 0.58,
    sizeClass: 'medium',
  },
  {
    id: 'garden-shrub',
    name: 'Garden shrub',
    price: 28,
    assetKey: 'vegetation/shrub',
    scale: 0.25,
    sizeClass: 'large',
  },
  {
    id: 'birdbath',
    name: 'Birdbath',
    price: 34,
    assetKey: 'decorations/birdbath',
    scale: 0.58,
    sizeClass: 'medium',
  },
]

/**
 * Lawn slots in 1672×941 world coordinates.
 * Kept off the desire path, pond, trees, friend spots, and permanent scenery.
 */
export const DECORATION_SLOTS: DecorationSlot[] = [
  { id: 'slot-01', x: 438, y: 742, sizeClass: 'small' },
  { id: 'slot-02', x: 548, y: 900, sizeClass: 'small' },
  { id: 'slot-03', x: 636, y: 848, sizeClass: 'small' },
  { id: 'slot-04', x: 700, y: 592, sizeClass: 'small' },
  { id: 'slot-05', x: 1048, y: 548, sizeClass: 'small' },
  { id: 'slot-06', x: 968, y: 748, sizeClass: 'small' },
  { id: 'slot-07', x: 1232, y: 828, sizeClass: 'small' },
  { id: 'slot-08', x: 936, y: 902, sizeClass: 'small' },
  { id: 'slot-09', x: 508, y: 628, sizeClass: 'medium' },
  { id: 'slot-10', x: 596, y: 572, sizeClass: 'medium' },
  { id: 'slot-11', x: 728, y: 918, sizeClass: 'medium' },
  { id: 'slot-12', x: 968, y: 408, sizeClass: 'medium' },
  { id: 'slot-13', x: 1076, y: 424, sizeClass: 'medium' },
  { id: 'slot-14', x: 1204, y: 592, sizeClass: 'medium' },
  { id: 'slot-15', x: 1124, y: 748, sizeClass: 'medium' },
  { id: 'slot-16', x: 1352, y: 556, sizeClass: 'medium' },
  { id: 'slot-17', x: 524, y: 792, sizeClass: 'large' },
  { id: 'slot-18', x: 676, y: 768, sizeClass: 'large' },
  { id: 'slot-19', x: 1196, y: 508, sizeClass: 'large' },
  { id: 'slot-20', x: 1268, y: 648, sizeClass: 'large' },
  { id: 'slot-21', x: 1072, y: 848, sizeClass: 'large' },
  { id: 'slot-22', x: 1404, y: 668, sizeClass: 'large' },
]

export function catalogItemById(itemId: string) {
  return DECORATION_CATALOG.find((item) => item.id === itemId) ?? null
}

export function slotFitsItem(
  slotSize: DecorationSizeClass,
  itemSize: DecorationSizeClass,
) {
  return DECORATION_SIZE_RANK[slotSize] >= DECORATION_SIZE_RANK[itemSize]
}

export function availableSlotsForItem(
  slots: DecorationSlot[],
  occupiedSlotIds: Iterable<string>,
  itemSize: DecorationSizeClass,
  currentSlotId?: string | null,
) {
  const occupied = new Set(occupiedSlotIds)
  if (currentSlotId) occupied.delete(currentSlotId)

  return slots.filter(
    (slot) => !occupied.has(slot.id) && slotFitsItem(slot.sizeClass, itemSize),
  )
}
