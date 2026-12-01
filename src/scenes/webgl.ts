let available: boolean | undefined

/** Choose the photographic presentation on devices without a WebGL 2 context. */
export function supportsWebGL() {
  if (available !== undefined) return available
  try {
    const probe = document.createElement('canvas').getContext('webgl2')
    available = Boolean(probe)
    probe?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    available = false
  }
  return available
}
