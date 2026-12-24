import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { UI_ASSETS } from '../../assets/uiAssets'
import type { Profile } from '../../data/worldTypes'
import { getCharacterSprite } from '../../scene/assets'
import { SoftPanel } from '../ui/SoftPanel'

type HowToPlayPanelProps = {
  open: boolean
  profile: Profile | null
  onClose: () => void
}

export function HowToPlayPanel({
  open,
  profile,
  onClose,
}: HowToPlayPanelProps) {
  const [view, setView] = useState<'guide' | 'settings'>('guide')
  const [wasOpen, setWasOpen] = useState(open)

  if (open !== wasOpen) {
    setWasOpen(open)
    if (!open) setView('guide')
  }

  const sprite = profile
    ? getCharacterSprite(profile.avatarKey, 'idle', profile.id)
    : null

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="kl-overlay absolute inset-0 z-30 flex items-start justify-end p-3 pt-20 sm:p-4 sm:pt-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ y: -8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -8, opacity: 0 }}
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[min(38rem,calc(100vh-6.5rem))] w-full max-w-sm flex-col"
          >
            <SoftPanel variant="guide" className="relative flex min-h-0 flex-1 flex-col px-2 pb-2">
              <div className="pt-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    {view === 'settings' ? (
                      <button
                        type="button"
                        onClick={() => setView('guide')}
                        className="text-xs font-extrabold text-moss"
                      >
                        ← How to Play
                      </button>
                    ) : (
                      <p className="text-[11px] font-extrabold tracking-wide text-moss uppercase">
                        Field guide
                      </p>
                    )}
                    <h2 className="mt-1 text-base font-extrabold">
                      {view === 'settings' ? 'Settings' : 'How to Play'}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label={
                      view === 'settings' ? 'Close settings' : 'Close how to play'
                    }
                    className="text-lg font-bold text-ink-soft"
                  >
                    ×
                  </button>
                </div>
                <img
                  src={UI_ASSETS.floralScrollAccent}
                  alt=""
                  className="mx-auto mt-1 h-6 w-auto"
                />
                <span className="kl-stitch mt-1" />
              </div>

              <div className="mt-2 min-h-0 flex-1 overflow-y-auto pr-1">
                {view === 'settings' ? (
                  <SettingsDetails profile={profile} spriteSrc={sprite?.src} />
                ) : (
                  <GuideDetails />
                )}
              </div>

              {view === 'guide' ? (
                <button
                  type="button"
                  onClick={() => setView('settings')}
                  className="mt-2 mb-1 self-start text-xs font-extrabold text-ink-soft underline decoration-beige underline-offset-2"
                >
                  Settings
                </button>
              ) : null}
            </SoftPanel>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

function GuideDetails() {
  return (
    <div className="space-y-4 pb-2 text-sm font-semibold text-ink">
      <section>
        <h3 className="text-sm font-extrabold">What is Kind Lines?</h3>
        <p className="mt-1 text-ink-soft">
          Kind Lines is inspired by desire paths: the little trails that form
          when people keep walking across grass instead of staying on the path. The more people walk on it, the deeper the desire path, which encourages even more people to walk on it.
        </p>
        <p className="mt-2 text-ink-soft">
          Every time you do something kind, your avatar walks the meadow’s
          shared path. As more friends contribute, the path becomes more
          established. The freshest footprints may fade, but your collective
          progress remains.
        </p>
      </section>

      <section>
        <h3 className="text-sm font-extrabold">How to play</h3>
        <ol className="mt-1 list-decimal space-y-1 pl-5 text-ink-soft">
          <li>Do something kind in real life.</li>
          <li>Log it with one tap.</li>
          <li>Watch your avatar deepen the path.</li>
          <li>Earn seeds and decorate your shared meadow.</li>
          <li>Invite friends and grow something beautiful together.</li>
        </ol>
      </section>

      <section className="rounded-2xl bg-cream/80 px-3 py-3">
        <h3 className="text-sm font-extrabold">A little extra</h3>
        <p className="mt-1 text-ink-soft">
          If you leave a little note about your kind act, you’ll earn 50% more
          seeds as a thank-you for reflecting. Notes are always optional!
        </p>
        <ul className="mt-2 space-y-1 text-ink-soft">
          <li>You may log more than one kind act in a day.</li>
          <li>Seed rewards grow smaller after the first few logs each day.</li>
          <li>Notes are visible to friends in the meadow.</li>
          <li>There are no leaderboards, rankings, or punitive streaks.</li>
        </ul>
      </section>
    </div>
  )
}

function SettingsDetails({
  profile,
  spriteSrc,
}: {
  profile: Profile | null
  spriteSrc?: string
}) {
  return (
    <div>
      {profile && spriteSrc ? (
        <div className="flex items-center gap-3">
          <img
            src={spriteSrc}
            alt=""
            className="h-14 w-12 object-contain object-bottom"
          />
          <div>
            <p className="text-sm font-extrabold">{profile.nickname}</p>
            <p className="text-xs font-bold text-ink-soft">
              Saved in this browser
            </p>
          </div>
        </div>
      ) : null}
      <p className="mt-3 pb-4 text-sm font-semibold text-ink-soft">
        Your nickname, avatar, and meadow progress stay with this browser.
        Clearing site data starts a new guest visit.
      </p>
    </div>
  )
}
