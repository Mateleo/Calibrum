<script lang="ts" setup>
import type { LadderPlayer } from "~/utils/api"

const props = defineProps<{ ranked: LadderPlayer[]; unranked: LadderPlayer[] }>()
const emit = defineEmits<{ highlight: [name?: string] }>()
const role = defineModel<string>("role", { required: true })
const sort = defineModel<string>("sort", { required: true })

const games = ({ account }: LadderPlayer) => (account.wins ?? 0) + (account.losses ?? 0)
const SORTS: Record<string, { label: string; value: (player: LadderPlayer) => number }> = {
  // LP alone can put a Master above a Grandmaster until the daily promotions: tier comes first.
  rank: {
    label: "Rang",
    value: ({ account }) => ["GRANDMASTER", "CHALLENGER"].indexOf(account.tier!) * 1e5 + (account.LPC ?? 0)
  },
  week: { label: "LP sur 7 jours", value: (player) => player.lp7d },
  // Below 20 games a winrate says little: those players go last.
  winrate: {
    label: "Winrate",
    value: (player) => (games(player) >= 20 ? (player.account.wins ?? 0) / games(player) : -1)
  },
  games: { label: "Nombre de games", value: games }
}

useGlide(useTemplateRef<HTMLElement>("list"))

const matchesRole = (player: LadderPlayer) => !role.value || player.role === role.value
const sorted = computed(() => {
  const { value } = SORTS[sort.value]
  return props.ranked.toSorted((a, b) => value(b) - value(a))
})
const shown = computed(() => sorted.value.filter(matchesRole))

/** Tier headings are rows too, so they glide with the players. Filtered-out rows stay mounted, hidden. */
const rows = computed(() => {
  const list: {
    key: string
    tier?: string
    count: number
    player?: LadderPlayer
    place: number
    spark?: ReturnType<typeof sparkline>
  }[] = []
  let tier = ""
  for (const player of sorted.value) {
    if (sort.value === "rank" && player.account.tier !== tier) {
      tier = player.account.tier!
      list.push({ key: tier, tier, count: shown.value.filter((p) => p.account.tier === tier).length, place: 0 })
    }
    const place = shown.value.indexOf(player) + 1
    list.push({ key: `@${player.name}`, player, count: 0, place, spark: sparks.value.get(player) })
  }
  return list
})
/** Drawn once per load, not on every sort or filter. */
const sparks = computed(() => new Map(props.ranked.map((player) => [player, sparkline(player.spark)])))
const unrankedNames = computed(() => props.unranked.filter(matchesRole).map((player) => player.name))

function sparkline(values: number[]) {
  if (!values.length) return
  const low = Math.min(...values)
  const span = Math.max(...values) - low || 1
  const points = values.map((value, index) => [(index / (values.length - 1)) * 90, 26 - ((value - low) / span) * 24])
  return { path: points.map((point) => point.map((n) => n.toFixed(1)).join(",")).join(" "), end: points.at(-1)![1] }
}
</script>

<template>
  <section>
    <div class="mb-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <SlideGroup
        :active="role"
        role="radiogroup"
        aria-label="Rôle"
        class="flex gap-1 max-md:w-full max-md:justify-between"
      >
        <label
          v-for="[key, label] in [['', 'Tous les rôles'], ...Object.entries(ROLES)]"
          :key="key"
          :data-active="role === key"
          class="grid h-11 min-w-11 cursor-pointer place-items-center rounded-lg px-2.5 font-medium transition hover:bg-card/60 active:scale-95 has-focus-visible:outline-2 has-focus-visible:outline-primary"
        >
          <input v-model="role" type="radio" name="role" :value="key" class="sr-only" :aria-label="label" />
          <img v-if="key" :src="`/img/positions/${key}.svg`" :title="label" alt="" width="22" height="22" />
          <span v-else>Tous</span>
        </label>
      </SlideGroup>
      <label class="flex items-center gap-2.5 text-muted max-md:w-full max-md:justify-between">
        Trier par
        <select v-model="sort" class="h-11 rounded-lg border border-border bg-card px-3 text-foreground">
          <option v-for="(option, key) in SORTS" :key="key" :value="key">{{ option.label }}</option>
        </select>
      </label>
    </div>
    <p class="sr-only" role="status">{{ plural(shown.length, "joueur") }}</p>

    <table class="ladder w-full text-right whitespace-nowrap">
      <thead class="text-[0.9375rem] text-muted">
        <tr>
          <th><span class="sr-only">Place</span></th>
          <th class="text-left">Joueur</th>
          <th class="max-md:hidden">Rôle</th>
          <th>LP</th>
          <th class="max-md:hidden">30 jours</th>
          <th>7 jours</th>
          <th class="max-md:hidden">Winrate</th>
        </tr>
      </thead>
      <tbody ref="list" @pointerleave="emit('highlight')">
        <tr
          v-for="{ key, tier, count, player, place, spark } in rows"
          v-show="place || count"
          :id="tier"
          :key="key"
          class="relative"
        >
          <td v-if="tier" colspan="7" class="!pt-8 !pb-2.5">
            <div class="flex items-center gap-4">
              <img :src="tierImage(tier)" alt="" class="w-15 md:w-19" />
              <h2 class="text-2xl">{{ tierLabel(tier) }}</h2>
              <span class="ml-auto text-muted"
                ><TweenNumber :value="count" :format="(n) => plural(n, 'joueur')"
              /></span>
            </div>
          </td>
          <template v-else-if="player">
            <td class="w-7 rounded-l-lg text-muted md:w-11" @pointerenter="emit('highlight', player.name)">
              {{ place }}
            </td>
            <td @pointerenter="emit('highlight', player.name)">
              <div class="flex max-w-[44vw] min-w-0 items-center gap-2.5 md:gap-3">
                <NuxtImg
                  :src="player.account.profileIcon"
                  preset="avatar"
                  alt=""
                  loading="lazy"
                  class="size-9.5 avatar"
                />
                <NuxtLink
                  :to="playerPath(player.name)"
                  class="truncate text-[1.0625rem] font-[560] after:absolute after:inset-0 after:rounded-lg"
                >
                  {{ player.name }}
                </NuxtLink>
                <LiveDot v-if="player.isLive" />
                <Badges :badges="player.badges" />
              </div>
            </td>
            <td class="max-md:hidden">
              <img
                :src="`/img/positions/${player.role}.svg`"
                :alt="ROLES[player.role]"
                :title="ROLES[player.role]"
                width="22"
                height="22"
                class="ml-auto"
              />
            </td>
            <td class="text-[1.0625rem] font-semibold">
              <span v-if="sort !== 'rank'" class="font-normal text-muted">{{ tierLabel(player.account.tier!) }}</span>
              {{ isApex(player.account.tier!) ? "" : `${player.account.rank} · `
              }}{{ formatNumber(player.account.LP ?? 0) }}
            </td>
            <td class="max-md:hidden">
              <svg v-if="spark" viewBox="0 0 96 28" aria-hidden="true" class="ml-auto h-7 w-24 overflow-visible">
                <polyline
                  :points="spark.path"
                  fill="none"
                  stroke="var(--color-muted)"
                  stroke-width="1.75"
                  stroke-linejoin="round"
                />
                <circle cx="90" :cy="spark.end" r="3.5" fill="var(--color-primary)" />
              </svg>
            </td>
            <td
              :class="signClass(player.lp7d)"
              :title="player.games7d ? `${player.games7d} games sur 7 jours` : undefined"
            >
              <template v-if="player.games7d">{{ formatSigned(player.lp7d) }}</template>
              <template v-else><span class="sr-only">aucune game</span>–</template>
            </td>
            <td class="rounded-r-lg max-md:hidden">
              {{ formatWinrate(player.account.wins ?? 0, player.account.losses ?? 0) }}
              <span class="text-muted">sur {{ formatNumber(games(player)) }}</span>
            </td>
          </template>
        </tr>
      </tbody>
    </table>
    <p v-if="!shown.length" class="py-4 text-muted">Aucun joueur classé sur ce rôle.</p>
    <div v-if="unrankedNames.length" class="mt-10">
      <h2>Pas encore classés</h2>
      <p class="mt-1.5 text-muted">{{ unrankedNames.join(", ") }}</p>
    </div>
  </section>
</template>

<style scoped>
@reference "~/assets/css/main.css";

th {
  @apply px-1.5 py-2 font-normal md:px-2.5;
}
td {
  @apply px-1.5 py-1.5 md:px-2.5;
}
tr:has(a:hover) td {
  @apply bg-card;
}
</style>
