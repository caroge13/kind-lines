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
      <SoftPanel className="w-full max-w-md px-2 py-1">
        <p className="text-sm font-extrabold">
          Place {itemName}
          {remainingCount > 1 ? ` · ${remainingCount} left` : ''}
        </p>
        <p className="mt-1 text-xs font-semibold text-ink-soft">
          {noSlots
            ? 'Looks like this little corner is full!'
            : slotSelected
              ? 'This spot looks good. Place it, or pick another.'
              : 'Tap a glowing spot in the meadow.'}
        </p>
        {error ? (
          <p className="mt-1 text-xs font-semibold text-danger">{error}</p>
        ) : null}
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="kl-btn-secondary flex-1"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!slotSelected || busy || noSlots}
            onClick={onConfirm}
            className="kl-btn-soft flex-1"
          >
            {busy ? 'Placing…' : 'Place'}
          </button>
        </div>
      </SoftPanel>
    </div>
  )
}
