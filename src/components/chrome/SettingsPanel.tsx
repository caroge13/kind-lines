import { AnimatePresence, motion } from 'motion/react'
import type { Profile } from '../../data/worldTypes'
import { getCharacterSprite } from '../../scene/assets'
import { SoftPanel } from '../ui/SoftPanel'

type SettingsPanelProps = {
  open: boolean
  profile: Profile | null
  onClose: () => void
}

export function SettingsPanel({ open, profile, onClose }: SettingsPanelProps) {
  const sprite = profile
    ? getCharacterSprite(profile.avatarKey, 'idle', profile.id)
    : null

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="absolute inset-0 z-30 flex items-start justify-end bg-[#4a3d55]/10 p-4 pt-20"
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
            className="w-full max-w-xs"
          >
            <SoftPanel className="p-4">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-base font-extrabold">Settings</h2>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close settings"
                  className="text-lg font-bold text-[#7a6b78]"
                >
                  ×
                </button>
              </div>
              {profile && sprite ? (
                <div className="mt-3 flex items-center gap-3">
                  <img
                    src={sprite.src}
                    alt=""
                    className="h-14 w-12 object-contain object-bottom"
                  />
                  <div>
                    <p className="text-sm font-extrabold">{profile.nickname}</p>
                    <p className="text-xs font-bold text-[#7a6b78]">
                      Saved in this browser
                    </p>
                  </div>
                </div>
              ) : null}
              <p className="mt-3 text-sm font-semibold text-[#7a6b78]">
                Your nickname, avatar, and meadow progress stay with this
                browser. Clearing site data starts a new guest visit.
              </p>
            </SoftPanel>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
