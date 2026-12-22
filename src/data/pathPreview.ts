export function isPathPreviewEnabled() {
  if (!import.meta.env.DEV) return false
  return new URLSearchParams(window.location.search).get('pathPreview') === '1'
}
