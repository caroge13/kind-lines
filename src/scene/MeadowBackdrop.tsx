import { MEADOW_BACKGROUND } from './assets'

export function MeadowBackdrop() {
  return (
    <img
      src={MEADOW_BACKGROUND}
      alt=""
      draggable={false}
      className="absolute inset-0 h-full w-full max-w-none select-none object-fill"
    />
  )
}
