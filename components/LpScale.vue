<script lang="ts" setup>
import type { LadderPlayer } from "~/utils/api"

const props = defineProps<{
  players: LadderPlayer[]
  role: string
  highlighted?: string
  cutoff: { chall: number; gm: number } | null
}>()
defineEmits<{ tier: [key: string] }>()

const GAP = 2
const plot = useTemplateRef("plot")
const { width, height } = useElementSize(plot)
const hovered = ref<string>()

const lines = computed(() =>
  props.cutoff
    ? [
        { tier: "grandmaster", label: "Grandmaster", short: "GM", lp: props.cutoff.gm },
        { tier: "challenger", label: "Challenger", short: "Chall", lp: props.cutoff.chall }
      ]
    : []
)

/** The scale runs from the lowest tier in the club to a little above Challenger (or the leader). */
const range = computed(() => {
  const values = props.players.map((player) => player.account.LPC ?? 0)
  const from = Math.floor(Math.min(...values) / 400) * 400
  const to = Math.max(...values, ...lines.value.map((line) => MASTER_LPC + line.lp)) + 200
  return { from, to }
})
const position = (lpc: number) => (lpc - range.value.from) / (range.value.to - range.value.from)

const tiers = computed(() => {
  const visible = TIERS.filter((tier) => tier.from >= range.value.from)
  return visible.map((tier, index) => ({
    ...tier,
    width: position(visible[index + 1]?.from ?? range.value.to) - position(tier.from),
    count: matching.value.filter((player) => Math.min((player.account.LPC ?? 0) / 400, 7) >> 0 === tier.from / 400)
      .length
  }))
})

const matching = computed(() => props.players.filter((player) => !props.role || player.role === props.role))

/** Piles avatars on free spots from left to right. */
function pile(size: number) {
  const ends: number[] = []
  const spots = new Map<string, { x: number; level: number }>()
  for (const player of matching.value.toReversed()) {
    const x = Math.max(0, position(player.account.LPC ?? 0) * width.value - size / 2)
    let level = ends.findIndex((end) => end <= x)
    if (level === -1) level = ends.length
    ends[level] = x + size + GAP
    spots.set(player.name, { x, level })
  }
  return { spots, levels: ends.length, size }
}

/** The plot height is fixed so nothing shifts: avatars shrink until the tallest pile fits. */
const layout = computed(() => {
  if (!width.value) return
  const room = height.value - (width.value < 700 ? 70 : 100)
  let size = width.value < 700 ? 16 : width.value < 1000 ? 26 : 34
  let result = pile(size)
  while (result.levels * (size + GAP) > room && size > 8) result = pile(--size)
  return result
})

const avatars = computed(() =>
  props.players.map((player, index) => {
    const spot = layout.value?.spots.get(player.name)
    return { player, spot, index, y: spot ? -spot.level * (layout.value!.size + GAP) - 4 : 0 }
  })
)
/** Filtered-out avatars keep their last position while they fade. */
const lastTransform = new Map<string, string>()
function transformOf({ player, spot, y }: (typeof avatars.value)[number]) {
  if (spot) lastTransform.set(player.name, `translate(${spot.x}px, ${y}px)`)
  return lastTransform.get(player.name)
}
const tip = computed(() => avatars.value.find(({ player, spot }) => spot && player.name === hovered.value))
</script>

<template>
  <section
    :aria-label="`L'échelle du club : ${players.length} joueurs classés`"
    class="relative mt-5"
    @pointerleave="hovered = undefined"
  >
    <div ref="plot" class="relative h-[300px] md:h-[370px]">
      <div
        v-for="line in lines"
        :key="line.tier"
        class="absolute bottom-0 h-[calc(100%-80px)] border-l-[1.5px] border-dashed border-muted md:h-[calc(100%-125px)]"
        :style="{ left: `${position(MASTER_LPC + line.lp) * 100}%` }"
      >
        <div
          class="absolute bottom-full w-11 -translate-x-1/2 pb-2 text-center text-sm leading-tight md:w-32 md:text-[0.9375rem]"
        >
          <img :src="tierImage(line.tier)" alt="" class="mx-auto mb-1 w-11 md:w-24" />
          <span class="md:hidden">{{ line.short }}</span>
          <span class="max-md:hidden">{{ line.label }}</span>
          <b class="block font-semibold">{{ formatNumber(line.lp) }}<span class="max-md:hidden"> LP</span></b>
        </div>
      </div>

      <template v-if="layout">
        <NuxtLink
          v-for="avatar in avatars"
          :key="avatar.player.name"
          :to="`/player/${encodeURIComponent(avatar.player.name)}`"
          tabindex="-1"
          aria-hidden="true"
          class="who absolute bottom-0 left-0"
          :class="{ off: !avatar.spot, hot: avatar.player.name === highlighted }"
          :style="{
            width: `${layout.size}px`,
            height: `${layout.size}px`,
            transform: transformOf(avatar),
            '--delay': `${(players.length - avatar.index) * 5}ms`
          }"
          @pointerenter="hovered = avatar.player.name"
        >
          <NuxtImg :src="avatar.player.account.profileIcon" width="76" height="76" format="webp" alt="" />
        </NuxtLink>
      </template>

      <ChartTip
        v-if="tip?.spot && layout"
        :x="tip.spot.x + layout.size / 2"
        :y="height + tip.y - layout.size"
        :parent-width="width"
      >
        <b class="block font-semibold">{{ tip.player.name }}</b>
        {{ formatRank(tip.player.account.tier!, tip.player.account.rank, tip.player.account.LP) }}
      </ChartTip>
    </div>

    <div class="flex gap-0.5">
      <a
        v-for="tier in tiers"
        :key="tier.key"
        :href="`#${tier.key}`"
        class="group min-w-0 overflow-hidden text-sm font-medium md:text-[0.9375rem]"
        :style="{ width: `${tier.width * 100}%` }"
        @click="$emit('tier', tier.key)"
      >
        <span class="mb-1.5 block h-1.5" :style="{ background: `var(--${tier.key.toLowerCase()})` }" />
        <span class="group-hover:underline md:hidden">{{ tier.short }}</span>
        <span class="group-hover:underline max-md:hidden">{{ tier.label }}</span>
        <small class="block text-sm font-normal text-muted max-md:hidden">{{ plural(tier.count, "joueur") }}</small>
      </a>
    </div>
  </section>
</template>

<style scoped>
.who {
  transition:
    transform 380ms var(--ease-out),
    opacity 220ms ease;

  img {
    width: 100%;
    height: 100%;
    border-radius: 20%;
    background: var(--color-secondary);
    transition: transform 180ms var(--ease-out);
    animation: settle 380ms var(--ease-out) var(--delay) backwards;
  }
  &:hover,
  &.hot {
    z-index: 5;
  }
  &:hover img,
  &.hot img {
    transform: scale(1.35);
  }
}
.off {
  opacity: 0;
  pointer-events: none;
}
@keyframes settle {
  from {
    opacity: 0;
    transform: translateY(-28px);
  }
}
</style>
