const DURATION = 1100
/** Room left above the element, so it does not touch the top of the window. */
const MARGIN = 16

let frame = 0
let stopListening: (() => void) | undefined

function stop() {
  cancelAnimationFrame(frame)
  stopListening?.()
  stopListening = undefined
}

const easeInOut = (progress: number) =>
  progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2

/**
 * Moves the page, slowly and softly, until the element is at the top of the window. The browser's own smooth scroll is
 * too quick and cannot be slowed down. The move stops if the user takes over, and is skipped if they asked for less motion.
 */
export function scrollToTop(element: HTMLElement): void {
  stop()
  const from = window.scrollY
  const to = from + element.getBoundingClientRect().top - MARGIN
  if (globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo(0, to)
    return
  }

  stopListening = () => {
    globalThis.removeEventListener('wheel', stop)
    globalThis.removeEventListener('touchstart', stop)
    globalThis.removeEventListener('keydown', stop)
  }
  globalThis.addEventListener('wheel', stop, { passive: true })
  globalThis.addEventListener('touchstart', stop, { passive: true })
  globalThis.addEventListener('keydown', stop)

  const started = performance.now()
  const step = (now: number) => {
    const progress = Math.min(1, (now - started) / DURATION)
    window.scrollTo(0, from + (to - from) * easeInOut(progress))
    if (progress < 1) {
      frame = requestAnimationFrame(step)
    } else {
      stop()
    }
  }
  frame = requestAnimationFrame(step)
}
