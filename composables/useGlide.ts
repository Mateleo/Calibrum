/**
 * Glides a list's children to their new place when the component re-renders, and fades new ones in.
 * Lighter than TransitionGroup on long tables: only rows on screen move, and it resumes from mid-flight.
 */
export function useGlide(list: Readonly<Ref<HTMLElement | null>>) {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)")
  const easing = "cubic-bezier(0.22, 1, 0.36, 1)"
  const running = new Set<Animation>()
  let before = new Map<Element, number>()

  const measure = () => {
    const tops = new Map<Element, number>()
    for (const row of list.value?.children ?? []) {
      const { top, height } = row.getBoundingClientRect()
      if (height) tops.set(row, top)
    }
    return tops
  }
  const play = (row: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
    const animation = row.animate(frames, { easing, ...options })
    running.add(animation)
    animation.onfinish = () => running.delete(animation)
  }

  onBeforeUpdate(() => (before = measure()))
  onUpdated(() => {
    for (const animation of running) animation.cancel()
    running.clear()
    if (reduced.value) return
    const height = window.innerHeight
    const onScreen = (top?: number) => top !== undefined && top > -80 && top < height
    for (const [row, top] of measure()) {
      const old = before.get(row)
      if (old === undefined) {
        if (onScreen(top)) play(row, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 60, fill: "backwards" })
      } else if (old !== top && (onScreen(top) || onScreen(old))) {
        const offset = Math.max(-height, Math.min(height, old - top))
        play(row, [{ transform: `translateY(${offset}px)` }, { transform: "none" }], { duration: 340 })
      }
    }
  })
}
