/*
 * jsdom runs no animations, so what waits for the end of one would wait forever. This ends at once those that
 * something waits for: a popup closing, content leaving and loan details folding away.
 */

// Without it, React listens for the prefixed name of the event.
globalThis.AnimationEvent ??= class extends Event {} as unknown as typeof AnimationEvent

const WAITED_FOR = '[class*="_leaving_"], dialog[class*="_closing_"], [class*="_closing_"] [class*="_fold_"]'

/** A test sets `held` to look at what is on screen while it leaves, and then ends the animation itself. */
export const animations = { held: false }

export function endAnimation(element: Element) {
  element.dispatchEvent(new AnimationEvent('animationend', { bubbles: true }))
}

new MutationObserver(() => {
  if (!animations.held) {
    document.querySelectorAll(WAITED_FOR).forEach(endAnimation)
  }
}).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] })
