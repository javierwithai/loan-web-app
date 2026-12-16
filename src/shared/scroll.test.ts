import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { scrollToTop } from './scroll'

function element(top: number) {
  const target = document.createElement('div')
  vi.spyOn(target, 'getBoundingClientRect').mockReturnValue({ top } as DOMRect)
  return target
}

function reducedMotion(reduced: boolean) {
  vi.stubGlobal('matchMedia', () => ({ matches: reduced }))
}

describe('scrollToTop', () => {
  const scrollTo = vi.fn()

  beforeEach(() => {
    vi.useFakeTimers()
    scrollTo.mockReset()
    window.scrollTo = scrollTo
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(100)
    reducedMotion(false)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('moves gradually and ends with the element a little below the top of the window', () => {
    scrollToTop(element(500))

    vi.advanceTimersByTime(300)
    const positions = scrollTo.mock.calls.map(([, y]) => y as number)
    expect(positions.length).toBeGreaterThan(0)
    expect(positions.at(-1)).toBeGreaterThan(100)
    expect(positions.at(-1)).toBeLessThan(584)

    vi.advanceTimersByTime(2000)
    expect(scrollTo).toHaveBeenLastCalledWith(0, 584)
    const calls = scrollTo.mock.calls.length
    vi.advanceTimersByTime(1000)
    expect(scrollTo).toHaveBeenCalledTimes(calls)
  })

  it('starts slowly: the first step is much smaller than a straight line', () => {
    scrollToTop(element(1000))

    vi.advanceTimersByTime(100)

    const first = scrollTo.mock.calls[0][1] as number
    expect(first - 100).toBeLessThan((1000 - 16) / 20)
  })

  it('moves up as well as down', () => {
    scrollToTop(element(-300))

    vi.advanceTimersByTime(3000)

    expect(scrollTo).toHaveBeenLastCalledWith(0, -216)
  })

  it('jumps at once when the user asked for less motion', () => {
    reducedMotion(true)

    scrollToTop(element(500))
    vi.advanceTimersByTime(3000)

    expect(scrollTo).toHaveBeenCalledTimes(1)
    expect(scrollTo).toHaveBeenCalledWith(0, 584)
  })

  it('replaces a move that is still going', () => {
    scrollToTop(element(500))
    vi.advanceTimersByTime(200)

    scrollToTop(element(900))
    vi.advanceTimersByTime(3000)

    expect(scrollTo).toHaveBeenLastCalledWith(0, 984)
  })

  it.each(['wheel', 'touchstart', 'keydown'])('stops when the user takes over with %s', (type) => {
    scrollToTop(element(500))
    vi.advanceTimersByTime(200)
    const calls = scrollTo.mock.calls.length

    globalThis.dispatchEvent(new Event(type))
    vi.advanceTimersByTime(3000)

    expect(scrollTo).toHaveBeenCalledTimes(calls)
  })
})
