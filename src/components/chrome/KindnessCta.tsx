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
      className="kl-cta absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap px-5 py-3.5 text-sm sm:bottom-7 sm:px-8 sm:text-lg"
    >
      <FootprintsIcon />
      {disabled ? 'Walking the path…' : 'I did something kind!'}
    </button>
  )
}

function FootprintsIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <ellipse cx="8" cy="9" rx="2.4" ry="3.4" fill="#fff8ee" />
      <ellipse cx="13.5" cy="13" rx="2.4" ry="3.4" fill="#fff8ee" />
    </svg>
  )
}
