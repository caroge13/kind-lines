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
      <p className="mt-2 text-sm font-semibold text-[#7a6b78]">{body}</p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 w-full rounded-full bg-[#efe8fb] px-4 py-3 text-sm font-extrabold text-[#7056ad]"
        >
          {actionLabel}
        </button>
      ) : null}
    </MeadowBackdropScreen>
  )
}
