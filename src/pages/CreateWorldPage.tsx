import { useState } from 'react'
import { MeadowBackdropScreen } from '../components/chrome/MeadowBackdropScreen'
import { friendlyError } from '../data/errors'
import { createWorld } from '../services/kindLinesApi'

type CreateWorldPageProps = {
  onCreated: () => Promise<void>
}

export function CreateWorldPage({ onCreated }: CreateWorldPageProps) {
  const [name, setName] = useState('Our Kindness Meadow')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      await createWorld(name)
      await onCreated()
    } catch (caught) {
      setError(
        friendlyError(
          caught,
          'The meadow could not be created. Please try again in a moment.',
        ),
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <MeadowBackdropScreen>
      <h1 className="text-xl font-extrabold">Create your meadow</h1>
      <p className="mt-1 text-sm font-semibold text-[#7a6b78]">
        You can start walking the path right away, then invite friends whenever
        you like.
      </p>
      <label className="mt-5 block">
        <span className="text-sm font-extrabold">Meadow name</span>
        <input
          value={name}
          maxLength={40}
          disabled={busy}
          onChange={(event) => setName(event.target.value)}
          className="mt-2 w-full rounded-2xl border border-[#eadfce] bg-white/80 px-4 py-3 text-sm font-semibold text-[#4a3d55] outline-none focus:border-[#cbb8ef] disabled:opacity-60"
        />
      </label>
      {error ? (
        <p className="mt-4 text-sm font-semibold text-[#9a4d5c]">{error}</p>
      ) : null}
      <button
        type="button"
        disabled={busy}
        onClick={() => void submit()}
        className="mt-5 w-full rounded-full bg-gradient-to-b from-[#9b82d4] to-[#7056ad] px-5 py-3 text-sm font-extrabold text-white shadow-[0_16px_30px_rgba(112,86,173,0.35)] disabled:opacity-70"
      >
        {busy ? 'Creating…' : 'Enter the meadow'}
      </button>
    </MeadowBackdropScreen>
  )
}
