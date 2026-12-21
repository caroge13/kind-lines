export function formatRelativeTime(isoTimestamp: string, now = Date.now()) {
  const then = new Date(isoTimestamp).getTime()
  if (Number.isNaN(then)) return 'Recently'

  const delta = Math.max(0, now - then)
  const minutes = Math.floor(delta / 60_000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  const days = Math.floor(hours / 24)
  if (days < 14) return `${days}d ago`

  return new Date(isoTimestamp).toLocaleDateString()
}
