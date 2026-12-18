<script lang="ts" setup>
const props = defineProps<{ days: Record<string, number> }>()

const DAY = 86_400_000
const WEEKS = 53
/** Phones only show the last half year. */
const PHONE_WEEKS = 26

const weeks = computed(() => {
  // Noon UTC keeps every step on the right Paris day, daylight saving included.
  const today = Date.parse(`${dayKey(Date.now())}T12:00:00Z`)
  const monday = today - ((new Date(today).getUTCDay() + 6) % 7) * DAY
  let month = -1
  return Array.from({ length: WEEKS }, (_, index) => {
    const start = monday - (WEEKS - 1 - index) * 7 * DAY
    const date = new Date(start)
    const label = date.getUTCMonth() !== month && date.getUTCDate() < 8 ? formatDate(date, { month: "short" }) : ""
    if (label) month = date.getUTCMonth()
    const days = Array.from({ length: 7 }, (_day, offset) => start + offset * DAY).filter((day) => day <= today)
    return { index, label, days: days.map((day) => ({ day, games: props.days[dayKey(day)] ?? 0 })) }
  })
})
const most = computed(() => Math.max(6, ...Object.values(props.days)))

const root = useTemplateRef("root")
const { width } = useElementSize(root)
const tip = ref<{ x: number; y: number; text: string }>()
function showTip(event: PointerEvent) {
  const cell = event.target as HTMLElement
  const { day, games } = cell.dataset
  if (!day) return (tip.value = undefined)
  const box = cell.getBoundingClientRect()
  const parent = root.value!.getBoundingClientRect()
  const text = `${plural(Number(games), "game")}, ${formatDate(Number(day))}`
  tip.value = { x: box.x + box.width / 2 - parent.x, y: box.y - parent.y, text }
}
</script>

<template>
  <div
    ref="root"
    role="img"
    :aria-label="`Games par jour sur un an, maximum ${Math.max(0, ...Object.values(days))} en un jour`"
    class="relative flex gap-[2px] text-[13px] text-muted"
    @pointermove="showTip"
    @pointerdown="showTip"
    @pointerleave="tip = undefined"
  >
    <div class="grid w-8 shrink-0 grid-rows-7 pt-5 leading-none">
      <span v-for="name in ['lun', '', 'mer', '', 'ven', '', '']" :key="name" class="flex items-center">{{
        name
      }}</span>
    </div>
    <div
      v-for="week in weeks"
      :key="week.index"
      class="min-w-0 flex-1"
      :class="{ 'max-md:hidden': week.index < WEEKS - PHONE_WEEKS }"
    >
      <div class="h-5 whitespace-nowrap">{{ week.label }}</div>
      <div
        v-for="{ day, games } in week.days"
        :key="day"
        :data-day="day"
        :data-games="games"
        class="mb-[2px] aspect-square rounded-[2.5px] bg-card"
        :style="
          games
            ? {
                background: `color-mix(in oklab, var(--color-primary) ${22 + 78 * (games / most)}%, var(--color-card))`
              }
            : undefined
        "
      />
    </div>
    <ChartTip v-if="tip" :x="tip.x" :y="tip.y" :parent-width="width">{{ tip.text }}</ChartTip>
  </div>
</template>
