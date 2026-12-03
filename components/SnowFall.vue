<script setup lang="ts">
const canvas = ref<HTMLCanvasElement>()
const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)")
const visibility = useDocumentVisibility()

interface Flake {
  x: number
  y: number
  r: number
  speed: number
  phase: number
  sway: number
}

onMounted(() => {
  const el = canvas.value
  const ctx = el?.getContext("2d")
  if (!el || !ctx) return

  let width = 0
  let height = 0
  let flakes: Flake[] = []
  let raf = 0
  let t = 0

  const flake = (y = Math.random() * height): Flake => ({
    x: Math.random() * width,
    y,
    r: 0.6 + Math.random() ** 3 * 2.8,
    speed: 0.25 + Math.random() * 0.6,
    phase: Math.random() * Math.PI * 2,
    sway: 0.15 + Math.random() * 0.45
  })

  const resize = () => {
    const dpr = Math.min(devicePixelRatio, 2)
    width = innerWidth
    height = innerHeight
    el.width = width * dpr
    el.height = height * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = "#eef8ff"
    flakes = Array.from({ length: Math.round(Math.min(180, (width * height) / 12000)) }, () => flake())
  }

  const draw = () => {
    ctx.clearRect(0, 0, width, height)
    for (const f of flakes) {
      ctx.globalAlpha = 0.35 + f.r / 6
      ctx.beginPath()
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const step = () => {
    raf = requestAnimationFrame(step)
    if (visibility.value !== "visible") return
    t += 0.008
    for (const f of flakes) {
      f.y += f.speed * (0.6 + f.r * 0.5)
      f.x += Math.sin(t * 2 + f.phase) * f.sway
      if (f.y > height + 4) Object.assign(f, flake(-4))
    }
    draw()
  }

  resize()
  useEventListener("resize", () => {
    resize()
    draw()
  })

  watch(
    reducedMotion,
    (still) => {
      cancelAnimationFrame(raf)
      if (still) draw()
      else step()
    },
    { immediate: true }
  )
  onBeforeUnmount(() => cancelAnimationFrame(raf))
})
</script>

<template>
  <canvas ref="canvas" aria-hidden="true" class="pointer-events-none fixed inset-0 z-[5] size-full" />
</template>
