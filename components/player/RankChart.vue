<script lang="ts" setup>
import type { LpUpdate, PlayerAccount } from "~/utils/api"

const props = defineProps<{ account: PlayerAccount }>()
const { data: prediction } = useFetch(() => `/api/AI/LPC/${props.account.id}`, { server: false, lazy: true })
const { data: cutoff } = useFetch("/api/cutoff", { lazy: true })

const DAY = 86_400_000
const RANGES = [
  { days: 30, label: "30 jours" },
  { days: 90, label: "90 jours" },
  { days: 999, label: "Saison" }
]
const days = ref(90)

const points = computed(() => props.account.lpUpdates.map((u) => ({ ...u, time: Date.parse(u.date) })))
const last = computed(() => points.value.at(-1)!)
const future = computed(() =>
  points.value.length > 20
    ? (prediction.value ?? []).map((LPC, i) => ({ time: last.value.time + (i + 1) * DAY, LPC }))
    : []
)
const visible = computed(() => {
  const recent = points.value.filter((point) => point.time >= Date.now() - days.value * DAY)
  return recent.length > 1 ? recent : points.value.slice(-20)
})
const best = computed(() => visible.value.reduce((top, point) => (point.LPC > top.LPC ? point : top)))

/** What the axes must cover: [start, end, lowest, highest]. Changing range glides from the current view. */
const target = computed(() => {
  const values = [...visible.value, ...future.value].map((point) => point.LPC)
  const low = Math.min(...values)
  const high = Math.max(...values)
  const padding = (high - low) * 0.06 + 12
  const end = future.value.at(-1)?.time ?? last.value.time
  return [visible.value[0].time, Math.max(end, visible.value[0].time + DAY), low - padding, high + padding]
})
const reduced = useMediaQuery("(prefers-reduced-motion: reduce)")
const view = useTransition(target, { duration: 400, easing: [0.22, 1, 0.36, 1], disabled: reduced })

const root = useTemplateRef("root")
const { width } = useElementSize(root)
const compact = computed(() => width.value < 560)
const frame = computed(() => ({
  left: compact.value ? 62 : 104,
  right: width.value - (compact.value ? 8 : 14),
  top: 26,
  bottom: (compact.value ? 260 : 380) - 28
}))
const x = (time: number) =>
  frame.value.left + ((time - view.value[0]) / (view.value[1] - view.value[0])) * (frame.value.right - frame.value.left)
const y = (lpc: number) =>
  frame.value.bottom -
  ((lpc - view.value[2]) / (view.value[3] - view.value[2])) * (frame.value.bottom - frame.value.top)
const line = (list: { time: number; LPC: number }[]) =>
  list.map((point) => `${x(point.time).toFixed(1)},${y(point.LPC).toFixed(1)}`).join(" ")

function rankTick(lpc: number) {
  const { tier, division, lp } = splitLpc(lpc)
  if (division) return compact.value ? `${tier[0]} ${division}` : `${tier} ${division}`
  return lp ? formatNumber(lp) + (compact.value ? "" : " LP") : "Master"
}
const ranks = computed(() => {
  const span = target.value[3] - target.value[2]
  const step = span > 1500 ? 400 : span > 700 ? 200 : 100
  const first = Math.ceil(target.value[2] / step) * step
  return Array.from({ length: Math.floor((target.value[3] - first) / step) + 1 }, (_, index) => first + index * step)
})
const dates = computed(() => {
  const count = compact.value ? 3 : 6
  return Array.from({ length: count }, (_, index) => {
    const share = index / (count - 1)
    return {
      x: frame.value.left + share * (frame.value.right - frame.value.left),
      time: view.value[0] + share * (view.value[1] - view.value[0]),
      anchor: index === 0 ? "start" : index === count - 1 ? "end" : "middle"
    }
  })
})
const limits = computed(() =>
  cutoff.value
    ? [
        { name: compact.value ? "GM" : "Grandmaster", lp: cutoff.value.gm },
        { name: compact.value ? "Chall" : "Challenger", lp: cutoff.value.chall }
      ].filter(({ lp }) => MASTER_LPC + lp > target.value[2] && MASTER_LPC + lp < target.value[3])
    : []
)
const bestAnchor = computed(() => {
  const at = x(best.value.time)
  return at > width.value - 130 ? "end" : at < frame.value.left + 70 ? "start" : "middle"
})

const hovered = shallowRef<LpUpdate & { time: number }>()
function onPointer(event: PointerEvent) {
  const time =
    view.value[0] +
    ((event.clientX - root.value!.getBoundingClientRect().x - frame.value.left) /
      (frame.value.right - frame.value.left)) *
      (view.value[1] - view.value[0])
  hovered.value = visible.value.reduce((near, point) =>
    Math.abs(point.time - time) < Math.abs(near.time - time) ? point : near
  )
}
</script>

<template>
  <section>
    <div class="flex flex-wrap items-center justify-between gap-4">
      <h2>Historique de rang</h2>
      <SlideGroup :active="days" role="group" aria-label="Période" class="flex gap-1">
        <button
          v-for="range in RANGES"
          :key="range.days"
          type="button"
          :aria-pressed="days === range.days"
          :data-active="days === range.days"
          class="min-h-11 rounded-lg px-3 font-medium transition hover:text-foreground active:scale-95"
          :class="days === range.days ? 'text-foreground' : 'text-muted'"
          @click="days = range.days"
        >
          {{ range.label }}
        </button>
      </SlideGroup>
    </div>

    <div
      ref="root"
      class="relative mt-4 h-[260px] touch-pan-y min-[660px]:h-[380px]"
      @pointermove="onPointer"
      @pointerdown="onPointer"
      @pointerleave="hovered = undefined"
    >
      <svg
        v-if="width"
        class="chart block size-full"
        role="img"
        :aria-label="`LP de ${account.name} du ${formatDate(visible[0].date)} au ${formatDate(last.date)}, de ${formatLpc(visible[0].LPC)} à ${formatLpc(last.LPC)}`"
      >
        <clipPath id="chart-area">
          <rect :x="frame.left - 6" y="0" :width="frame.right - frame.left + 12" :height="frame.bottom + 8" />
        </clipPath>
        <TransitionGroup name="fade">
          <g v-for="lpc in ranks" :key="lpc" :transform="`translate(0 ${y(lpc)})`">
            <line :x1="frame.left" :x2="frame.right" stroke="var(--color-secondary)" />
            <text :x="frame.left - 10" y="5" text-anchor="end">{{ rankTick(lpc) }}</text>
          </g>
          <g v-for="limit in limits" :key="limit.name" :transform="`translate(0 ${y(MASTER_LPC + limit.lp)})`">
            <line
              :x1="frame.left"
              :x2="frame.right"
              stroke="var(--color-muted)"
              stroke-width="1.5"
              stroke-dasharray="6 4"
            />
            <text class="strong" :x="frame.left + 4" y="-7">{{ limit.name }} {{ formatNumber(limit.lp) }} LP</text>
          </g>
        </TransitionGroup>
        <text v-for="date in dates" :key="date.x" :x="date.x" :y="frame.bottom + 24" :text-anchor="date.anchor">
          {{ formatDate(date.time, { day: "numeric", month: "short" }) }}
        </text>

        <g clip-path="url(#chart-area)" fill="none" stroke="var(--color-primary)" stroke-linejoin="round">
          <polyline class="draw" pathLength="1" :points="line(points)" stroke-width="2" />
          <Transition name="fade">
            <polyline
              v-if="future.length"
              :points="line([last, ...future])"
              stroke-width="2.5"
              stroke-dasharray="1 6"
              stroke-linecap="round"
            />
          </Transition>
        </g>
        <g :transform="`translate(${x(best.time)} ${y(best.LPC)})`">
          <circle r="5" class="dot" />
          <text class="strong" y="-11" :text-anchor="bestAnchor">{{ formatLpc(best.LPC) }}</text>
        </g>
        <g v-if="hovered" :transform="`translate(${x(hovered.time)} 0)`">
          <line :y1="frame.top" :y2="frame.bottom" stroke="var(--color-muted)" />
          <circle :cy="y(hovered.LPC)" r="5" class="dot" />
        </g>
      </svg>
      <ChartTip v-if="hovered" :x="x(hovered.time)" :y="y(hovered.LPC)" :parent-width="width">
        <b class="font-semibold">{{ formatLpc(hovered.LPC) }}</b> ({{ formatSigned(hovered.lastUpdateDiff) }})<br />
        <template v-if="hovered.championId">
          {{ championName(hovered.championName) }} {{ hovered.kill }}/{{ hovered.death }}/{{ hovered.assist }},
        </template>
        {{ formatDate(hovered.date) }}
      </ChartTip>
    </div>
    <p class="mt-2 flex gap-6 text-[0.9375rem] text-muted">
      <span><i class="mr-2 inline-block w-5.5 border-t-2 border-primary align-middle" />LP</span>
      <span v-if="future.length">
        <i class="mr-2 inline-block w-5.5 border-t-3 border-dotted border-primary align-middle" />Prédiction à 10 jours
      </span>
    </p>
  </section>
</template>

<style scoped>
text {
  fill: var(--color-muted);
  font-size: 14px;
}
.strong {
  paint-order: stroke;
  stroke: var(--color-background);
  stroke-width: 5px;
  stroke-linejoin: round;
  fill: var(--color-foreground);
  font-weight: 600;
}
.dot {
  fill: var(--color-primary);
  stroke: var(--color-background);
  stroke-width: 2;
}
.draw {
  animation: draw 700ms ease-out;
}
@keyframes draw {
  from {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
  }
  to {
    stroke-dasharray: 1;
    stroke-dashoffset: 0;
  }
}
</style>
