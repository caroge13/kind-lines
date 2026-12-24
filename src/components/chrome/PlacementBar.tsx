import { SoftPanel } from '../ui/SoftPanel'

type PlacementBarProps = {
  itemName: string
  remainingCount?: number
  slotSelected: boolean
  noSlots: boolean
  busy?: boolean
  error?: string | null
  onConfirm: () => void
  onCancel: () => void
}

export function PlacementBar({
  itemName,
  remainingCount = 1,
  slotSelected,
  noSlots,
  busy = false,
  error = null,
  onConfirm,
  onCancel,
}: PlacementBarProps) {
  return (
    <div className="absolute inset-x-3 bottom-5 z-30 flex justify-center sm:bottom-7">
      <SoftPanel className="w-full max-w-md p-3">
        <p className="text-sm font-extrabold">
          Place {itemName}
          {remainingCount > 1 ? ` · ${remainingCount} left` : ''}
        </p>
        <p className="mt-1 text-xs font-semibold text-[#7a6b78]">
          {noSlots
            ? 'Looks like this little corner is full!'
            : slotSelected
              ? 'This spot looks good. Place it, or pick another.'
              : 'Tap a glowing spot in the meadow.'}
        </p>
        {error ? (
          <p className="mt-1 text-xs font-semibold text-[#9a4d5c]">{error}</p>
        ) : null}
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-full bg-[#f3eee4] px-3 py-2 text-sm font-extrabold text-[#4a3d55]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!slotSelected || busy || noSlots}
            onClick={onConfirm}
            className="flex-1 rounded-full bg-[#efe8fb] px-3 py-2 text-sm font-extrabold text-[#7056ad] disabled:opacity-55"
          >
            {busy ? 'Placing…' : 'Place'}
          </button>
        </div>
      </SoftPanel>
    </div>
  )
}
