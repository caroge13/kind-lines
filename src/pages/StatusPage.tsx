import { MeadowBackdropScreen } from '../components/chrome/MeadowBackdropScreen'

type StatusPageProps = {
  title: string
  body: string
  actionLabel?: string
  onAction?: () => void
}

export function StatusPage({
  title,
  body,
  actionLabel,
  onAction,
}: StatusPageProps) {
  return (
    <MeadowBackdropScreen>
      <h1 className="text-xl font-extrabold">{title}</h1>
      <p className="mt-2 text-sm font-semibold text-ink-soft">{body}</p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="kl-btn-soft mt-5 w-full py-3"
        >
          {actionLabel}
        </button>
      ) : null}
    </MeadowBackdropScreen>
  )
}
