/** A ref for a new step: it starts at the top of the popup, with focus on it. The element needs a `tabIndex`. */
export function focusOnMount(node: HTMLElement | null) {
  if (node) {
    node.closest('dialog')?.scrollTo?.({ top: 0 })
    node.focus({ preventScroll: true })
  }
}

/** A ref for what appears below what is on screen: focus moves to it, and so does the view. */
export function revealOnMount(node: HTMLElement | null) {
  if (node) {
    node.focus({ preventScroll: true })
    node.scrollIntoView?.({ block: 'start' })
  }
}
