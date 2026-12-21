type KindnessCtaProps = {
  onClick: () => void
  disabled?: boolean
}

export function KindnessCta({ onClick, disabled = false }: KindnessCtaProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-b from-[#9b82d4] to-[#7056ad] px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_16px_30px_rgba(112,86,173,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_34px_rgba(112,86,173,0.42)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#efe8fb] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70 disabled:shadow-[0_16px_30px_rgba(112,86,173,0.2)] sm:bottom-7 sm:px-8 sm:text-lg"
    >
      <FootprintsIcon />
      {disabled ? 'Walking the path…' : 'I did something kind!'}
    </button>
  )
}

function FootprintsIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <ellipse cx="8" cy="9" rx="2.4" ry="3.4" fill="white" />
      <ellipse cx="13.5" cy="13" rx="2.4" ry="3.4" fill="white" />
    </svg>
  )
}
