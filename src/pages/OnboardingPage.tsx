import { useState } from 'react'
import { MeadowBackdropScreen } from '../components/chrome/MeadowBackdropScreen'
import { CHARACTER_KEYS, getCharacterSprite } from '../scene/assets'
import { friendlyError } from '../data/errors'

const AVATAR_LABELS: Record<(typeof CHARACTER_KEYS)[number], string> = {
  maple: 'Maple',
  rio: 'Rio',
  luna: 'Luna',
  cedar: 'Cedar',
  ivy: 'Ivy',
  theo: 'Theo',
}

type OnboardingPageProps = {
  title?: string
  subtitle?: string
  submitLabel?: string
  onComplete: (nickname: string, avatarKey: string) => Promise<void>
}

export function OnboardingPage({
  title = 'Welcome to Kind Lines',
  subtitle = 'Choose a nickname and a friend to walk with. No email needed.',
  submitLabel = 'Continue',
  onComplete,
}: OnboardingPageProps) {
  const [nickname, setNickname] = useState('')
  const [avatarKey, setAvatarKey] = useState<(typeof CHARACTER_KEYS)[number]>('rio')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async () => {
    const trimmed = nickname.trim()
    if (!trimmed) {
      setError('Please choose a nickname.')
      return
    }

    setBusy(true)
    setError(null)
    try {
      await onComplete(trimmed, avatarKey)
    } catch (caught) {
      setError(
        friendlyError(caught, 'That did not save. Please try again in a moment.'),
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <MeadowBackdropScreen>
      <h1 className="text-xl font-extrabold">{title}</h1>
      <p className="mt-1 text-sm font-semibold text-ink-soft">{subtitle}</p>

      <label className="mt-5 block">
        <span className="text-sm font-extrabold">Nickname</span>
        <input
          value={nickname}
          maxLength={24}
          disabled={busy}
          onChange={(event) => setNickname(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              void submit()
            }
          }}
          placeholder="What should friends call you?"
          className="kl-field mt-2 px-4 py-3 text-sm font-semibold disabled:opacity-60"
        />
      </label>

      <p className="mt-5 text-sm font-extrabold">Avatar</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {CHARACTER_KEYS.map((key) => {
          const sprite = getCharacterSprite(key, 'idle', key)
          const selected = avatarKey === key
          return (
            <button
              key={key}
              type="button"
              disabled={busy}
              onClick={() => setAvatarKey(key)}
              className={`rounded-[22px] border px-2 py-3 text-center transition ${
                selected
                  ? 'border-moss bg-sage-wash'
                  : 'border-beige bg-white/70 hover:bg-panel'
              }`}
            >
              <img
                src={sprite.src}
                alt=""
                className="mx-auto h-16 w-auto object-contain object-bottom sm:h-20"
              />
              <span className="mt-2 block text-xs font-extrabold">
                {AVATAR_LABELS[key]}
              </span>
            </button>
          )
        })}
      </div>

      {error ? (
        <p className="mt-4 text-sm font-semibold text-danger">{error}</p>
      ) : null}

      <button
        type="button"
        disabled={busy}
        onClick={() => void submit()}
        className="kl-btn-primary mt-5 w-full"
      >
        {busy ? 'Saving…' : submitLabel}
      </button>
    </MeadowBackdropScreen>
  )
}
