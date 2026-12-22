import { useState } from 'react'
import {
  derivePathProgress,
  mockContributions,
} from '../../data/pathProgress'
import type { PathProgress } from '../../data/types'
import { SoftPanel } from '../ui/SoftPanel'

const COUNT_OPTIONS = [0, 1, 5, 15, 50, 100] as const
const AGE_OPTIONS = [0, 3, 7, 14, 30] as const

type PathPreviewPanelProps = {
  onChange: (progress: PathProgress | null) => void
}

export function PathPreviewPanel({ onChange }: PathPreviewPanelProps) {
  const [open, setOpen] = useState(true)
  const [count, setCount] = useState<(typeof COUNT_OPTIONS)[number]>(15)
  const [ageDays, setAgeDays] = useState<(typeof AGE_OPTIONS)[number]>(0)
  const [clockOffsetDays, setClockOffsetDays] = useState(0)
  const [now] = useState(() => Date.now())

  const apply = (
    nextCount: number,
    nextAge: number,
    nextOffset: number,
  ) => {
    const evaluatedAt = now + nextOffset * 24 * 60 * 60 * 1000
    onChange(
      derivePathProgress(
        mockContributions(nextCount, nextAge, now),
        evaluatedAt,
      ),
    )
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setOpen(true)
        }}
        className="absolute bottom-24 left-3 z-40 rounded-full bg-[#fffaf3]/95 px-3 py-2 text-xs font-extrabold text-[#7056ad] shadow-sm"
      >
        Path preview
      </button>
    )
  }

  return (
    <div className="absolute bottom-24 left-3 z-40 w-[min(18rem,calc(100%-1.5rem))]">
      <SoftPanel className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-extrabold text-[#7056ad]">Dev path preview</p>
            <p className="text-[11px] font-semibold text-[#7a6b78]">
              Mock history only. Real logs and seeds stay unchanged.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false)
            }}
            className="text-sm font-bold text-[#7a6b78]"
            aria-label="Close path preview"
          >
            ×
          </button>
        </div>

        <p className="mt-3 text-[11px] font-extrabold text-[#7a6b78]">
          Contributions
        </p>
        <div className="mt-1 flex flex-wrap gap-1">
          {COUNT_OPTIONS.map((option) => (
            <PreviewChip
              key={option}
              active={count === option}
              label={String(option)}
              onClick={() => {
                setCount(option)
                apply(option, ageDays, clockOffsetDays)
              }}
            />
          ))}
        </div>

        <p className="mt-3 text-[11px] font-extrabold text-[#7a6b78]">
          Last activity
        </p>
        <div className="mt-1 flex flex-wrap gap-1">
          {AGE_OPTIONS.map((option) => (
            <PreviewChip
              key={option}
              active={ageDays === option}
              label={option === 0 ? 'Today' : `${option}d`}
              onClick={() => {
                setAgeDays(option)
                apply(count, option, clockOffsetDays)
              }}
            />
          ))}
        </div>

        <label className="mt-3 block text-[11px] font-extrabold text-[#7a6b78]">
          Clock +{clockOffsetDays}d
          <input
            type="range"
            min={0}
            max={30}
            value={clockOffsetDays}
            onChange={(event) => {
              const next = Number(event.target.value)
              setClockOffsetDays(next)
              apply(count, ageDays, next)
            }}
            className="mt-1 w-full"
          />
        </label>

        <div className="mt-3 flex flex-wrap gap-1">
          <PreviewChip
            label="Live path"
            active={false}
            onClick={() => onChange(null)}
          />
          <PreviewChip
            label="New + today"
            active={count === 5 && ageDays === 0}
            onClick={() => {
              setCount(5)
              setAgeDays(0)
              setClockOffsetDays(0)
              apply(5, 0, 0)
            }}
          />
          <PreviewChip
            label="Mature + today"
            active={count === 50 && ageDays === 0}
            onClick={() => {
              setCount(50)
              setAgeDays(0)
              setClockOffsetDays(0)
              apply(50, 0, 0)
            }}
          />
          <PreviewChip
            label="Mature + 30d"
            active={count === 50 && ageDays === 30}
            onClick={() => {
              setCount(50)
              setAgeDays(30)
              setClockOffsetDays(0)
              apply(50, 30, 0)
            }}
          />
        </div>
      </SoftPanel>
    </div>
  )
}

function PreviewChip({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-2 py-1 text-[11px] font-extrabold ${
        active ? 'bg-[#efe8fb] text-[#7056ad]' : 'bg-[#f3eee4] text-[#4a3d55]'
      }`}
    >
      {label}
    </button>
  )
}
