<script setup lang="ts">
/**
 * Light snowfall: drawn at 1x resolution (flakes are soft anyway), capped at 30 fps,
 * batched into 3 fills per frame, and fully stopped when the tab is hidden.
 */
const canvas = ref<HTMLCanvasElement>()
const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)")
const visibility = useDocumentVisibility()

const FRAME_MS = 1000 / 30
const LAYERS = [0.4, 0.6, 0.85] // alpha per depth layer, back to front

interface Flake {
  x: number
  y: number
  r: number
  speed: number
  phase: number
  sway: number
  layer: number
}

onMounted(() => {
  const el = canvas.value
  const ctx = el?.getContext("2d", { alpha: true, desynchronized: true })
  if (!el || !ctx) return

  let width = 0
  let height = 0
  let flakes: Flake[] = []
  let raf = 0
  let last = 0

  const flake = (y = Math.random() * height): Flake => {
    const layer = Math.floor(Math.random() ** 1.6 * LAYERS.length)
    return {
      x: Math.random() * width,
      y,
      r: 0.8 + layer * 0.7 + Math.random() * 0.6,
      speed: 0.5 + layer * 0.45 + Math.random() * 0.4,
      phase: Math.random() * Math.PI * 2,
      sway: 0.2 + Math.random() * 0.5,
      layer
    }
  }

  const resize = () => {
    width = el.width = innerWidth
    height = el.height = innerHeight
    ctx.fillStyle = "#eef8ff"
    flakes = Array.from({ length: Math.round(Math.min(90, (width * height) / 20000)) }, () => flake())
  }

  const draw = () => {
    ctx.clearRect(0, 0, width, height)
    LAYERS.forEach((alpha, layer) => {
      ctx.globalAlpha = alpha
      ctx.beginPath()
      for (const f of flakes) {
        if (f.layer !== layer) continue
        ctx.moveTo(f.x + f.r, f.y)
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
      }
      ctx.fill()
    })
  }

  const step = (now: number) => {
    raf = requestAnimationFrame(step)
    if (now - last < FRAME_MS) return
    const dt = Math.min((now - last) / FRAME_MS, 3)
    last = now
    const t = now / 1000
    for (const f of flakes) {
      f.y += f.speed * dt
      f.x += Math.sin(t + f.phase) * f.sway * dt
      if (f.y > height + 4) Object.assign(f, flake(-4))
    }
    draw()
  }

  const stop = () => cancelAnimationFrame(raf)
  const start = () => {
    stop()
    if (reducedMotion.value || visibility.value !== "visible") return draw()
    last = performance.now()
    raf = requestAnimationFrame(step)
  }

  resize()
  useEventListener(
    "resize",
    useDebounceFn(() => (resize(), draw()), 150)
  )
  watch([reducedMotion, visibility], start, { immediate: true })
  onBeforeUnmount(stop)
})
</script>

<template>
  <canvas ref="canvas" aria-hidden="true" class="pointer-events-none fixed inset-0 z-[5] size-full" />
</template>
