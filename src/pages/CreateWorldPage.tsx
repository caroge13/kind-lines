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
      <p className="mt-1 text-sm font-semibold text-ink-soft">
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
          className="kl-field mt-2 px-4 py-3 text-sm font-semibold disabled:opacity-60"
        />
      </label>
      {error ? (
        <p className="mt-4 text-sm font-semibold text-danger">{error}</p>
      ) : null}
      <button
        type="button"
        disabled={busy}
        onClick={() => void submit()}
        className="kl-btn-primary mt-5 w-full py-3"
      >
        {busy ? 'Creating…' : 'Enter the meadow'}
      </button>
    </MeadowBackdropScreen>
  )
}
