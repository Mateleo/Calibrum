<script lang="ts" setup>
const props = defineProps<{ accountId: string }>()
const { data: pool, status, refresh } = useFetch(() => `/api/champions/${props.accountId}`, { lazy: true })
type Champion = NonNullable<typeof pool.value>["champions"][number]

/** Under this many games the stats are noise: those champions are folded. */
const MIN_GAMES = 5

const champions = computed(() => pool.value?.champions ?? [])
const main = computed(() => champions.value[0])
const share = computed(() => Math.round((main.value.games / pool.value!.totalGames) * 100))
const archetype = computed(() => {
  const size = pool.value!.effectivePoolSize
  if (share.value >= 60)
    return ["One-Trick", `${championName(main.value.championName)} n'est pas un pick, c'est un mode de vie.`]
  if (size <= 3.5) return ["Specialist", "Un petit pool, bien affûté."]
  if (size <= 6.5) return ["Versatile", "À l'aise sur plein de champions, dur à ban."]
  return ["Champion Collector", "Le pool est un océan. Bonne chance en draft."]
})

/** One champion per highlight, in order of priority. */
const highlights = computed(() => {
  const used = new Set<number>()
  const eligible = champions.value.filter((champion) => champion.games >= 3)
  const best = (score: (champion: Champion) => number) => eligible.toSorted((a, b) => score(b) - score(a))
  const free = (champion: Champion) => !used.has(champion.championId)
  const recentWins = (champion: Champion) => champion.form.filter((result) => result === "W").length
  const list: { champion: Champion; label: string; value: string; detail: string; tone?: number }[] = []
  const add = (
    champion: Champion | undefined,
    highlight: (champion: Champion) => Omit<(typeof list)[number], "champion">
  ) => {
    if (!champion) return
    used.add(champion.championId)
    list.push({ champion, ...highlight(champion) })
  }

  add(eligible[0], (c) => ({
    label: "Comfort pick",
    value: plural(c.games, "game"),
    detail: `${formatPercent(c.winrate)} de winrate`
  }))
  add(best((c) => c.netLp).filter((c) => c.netLp > 0)[0], (c) => ({
    label: "LP printer",
    value: `${formatSigned(c.netLp)} LP`,
    detail: `${formatSigned(c.avgLp, 1)} LP par game`,
    tone: c.netLp
  }))
  add(
    best((c) => -c.netLp)
      .filter((c) => c.netLp < 0)
      .slice(0, 1)
      .find(free),
    (c) => ({
      label: "Cursed pick",
      value: `${formatSigned(c.netLp)} LP`,
      detail: `en ${plural(c.games, "game")}`,
      tone: c.netLp
    })
  )
  add(
    best((c) => c.winrate).find((c) => free(c) && c.winrate >= 60),
    (c) => ({
      label: "Hidden gem",
      value: formatPercent(c.winrate),
      detail: `en ${plural(c.games, "game")} seulement`
    })
  )
  add(
    champions.value.find((c) => free(c) && c.games >= 5 && recentWins(c) >= 4 && c.recent),
    (c) => ({
      label: "On fire",
      value: `${recentWins(c)} sur 5`,
      detail: "victoires récentes"
    })
  )
  return list
})

const COLUMNS = [
  { key: "games", label: "Games" },
  { key: "winrate", label: "Winrate" },
  { key: "kda", label: "KDA", class: "max-md:hidden" },
  { key: "avgLp", label: "LP par game", class: "max-lg:hidden" },
  { key: "netLp", label: "LP nets" }
] as const
const sort = ref<(typeof COLUMNS)[number]["key"]>("games")
const ascending = ref(false)
function sortBy(key: typeof sort.value) {
  ascending.value = sort.value === key && !ascending.value
  sort.value = key
}

useGlide(useTemplateRef<HTMLElement>("list"))
const unfolded = ref(false)
const rare = computed(() => {
  const list = champions.value.filter((champion) => champion.games < MIN_GAMES)
  return list.length === champions.value.length ? [] : list
})
const rows = computed(() => {
  const direction = ascending.value ? 1 : -1
  const sorted = champions.value.toSorted((a, b) => direction * (a[sort.value] - b[sort.value]))
  const regular = sorted.filter((champion) => !rare.value.includes(champion))
  return unfolded.value ? [...regular, ...sorted.filter((champion) => rare.value.includes(champion))] : regular
})
</script>

<template>
  <div v-if="status === 'error'" class="mt-8">
    <StateBox title="Les champions ne répondent pas">
      Les stats n'ont pas pu être chargées. Réessaie dans un instant.
      <template #action><button class="btn" @click="refresh()">Recharger les champions</button></template>
    </StateBox>
  </div>
  <div v-else-if="!pool" class="mt-9 h-96 animate-pulse rounded-lg bg-card" role="status" aria-label="Chargement" />
  <StateBox v-else-if="!main" title="Aucun champion cette saison" class="mt-8">
    Cet onglet se remplit après la première game classée.
  </StateBox>
  <div v-else>
    <section class="mt-9 mb-12 grid items-end gap-6 md:grid-cols-2 md:gap-16">
      <div>
        <h2 class="text-[clamp(1.75rem,1.2rem+1.7vw,2.6rem)]">
          {{ championName(main.championName) }}, {{ formatPercent(share) }} de ses games
        </h2>
        <p class="mt-3 max-w-[44ch]"><b class="font-semibold">{{ archetype[0] }}.</b> {{ archetype[1] }}</p>
        <p class="mt-3 max-w-[44ch] text-muted">
          {{ plural(pool.totalGames, "game") }}, {{ formatPercent(pool.winrate, 1) }} de winrate,
          {{ formatKda(pool.kda) }} de KDA, {{ plural(pool.poolSize, "champion") }}.
        </p>
      </div>
      <div>
        <div class="share flex h-10 gap-0.5 overflow-hidden rounded" aria-hidden="true">
          <i
            v-for="champion in champions"
            :key="champion.championId"
            class="min-w-px bg-border first:bg-primary"
            :style="{ flex: champion.games }"
            :title="`${championName(champion.championName)}, ${plural(champion.games, 'game')}`"
          />
        </div>
        <p class="mt-3 text-muted">Part de chaque champion dans ses {{ plural(pool.totalGames, "game") }}.</p>
      </div>
    </section>

    <section v-if="highlights.length" aria-label="Temps forts" class="mb-12 grid gap-x-16 gap-y-2 md:grid-cols-2">
      <MediaRow
        v-for="{ champion, label, value, detail, tone } in highlights"
        :key="label"
        size="lg"
        :image="championIcon(champion.championId)"
        :title="`${label} : ${championName(champion.championName)}`"
        :detail="detail"
        :value="value"
        :tone="tone"
      />
    </section>

    <section>
      <h2>Tout le pool</h2>
      <table class="mt-2 w-full text-right whitespace-nowrap">
        <thead class="text-[0.9375rem] text-muted">
          <tr>
            <th class="text-left">Champion</th>
            <th
              v-for="column in COLUMNS"
              :key="column.key"
              :class="'class' in column && column.class"
              :aria-sort="sort === column.key ? (ascending ? 'ascending' : 'descending') : undefined"
            >
              <button
                type="button"
                class="min-h-11 transition hover:text-foreground"
                :class="{ 'text-foreground': sort === column.key }"
                @click="sortBy(column.key)"
              >
                {{ column.label }}{{ sort === column.key ? (ascending ? " ↑" : " ↓") : "" }}
              </button>
            </th>
            <th class="max-lg:hidden">5 dernières</th>
            <th class="max-md:hidden" title="Winrate comparé aux autres joueurs Calibrum sur ce champion">
              Face au club
            </th>
          </tr>
        </thead>
        <tbody ref="list">
          <tr v-for="champion in rows" :key="champion.championId" class="transition-colors hover:bg-card">
            <td>
              <div class="flex max-w-[36vw] items-center gap-2 md:gap-3">
                <NuxtImg
                  :src="championIcon(champion.championId)"
                  width="112"
                  height="112"
                  format="webp"
                  alt=""
                  loading="lazy"
                  class="size-7.5 avatar max-[360px]:hidden md:size-9.5"
                />
                <b class="truncate font-semibold">{{ championName(champion.championName) }}</b>
              </div>
            </td>
            <td>
              {{ champion.games }}
              <small>{{ champion.wins }} V {{ champion.losses }} D</small>
            </td>
            <td>{{ formatPercent(champion.winrate) }}</td>
            <td class="max-md:hidden">
              {{ formatKda(champion.kda) }}
              <small>
                {{
                  [champion.avgKills, champion.avgDeaths, champion.avgAssists]
                    .map((n) => formatNumber(n, 1))
                    .join(" / ")
                }}
              </small>
            </td>
            <td class="max-lg:hidden" :class="signClass(champion.avgLp)">{{ formatSigned(champion.avgLp, 1) }}</td>
            <td class="font-semibold" :class="signClass(champion.netLp)">{{ formatSigned(champion.netLp) }}</td>
            <td class="max-lg:hidden">
              <span
                class="inline-flex items-end gap-0.75"
                role="img"
                :aria-label="champion.form.map((result) => (result === 'W' ? 'victoire' : 'défaite')).join(', ')"
              >
                <i
                  v-for="(result, index) in champion.form"
                  :key="index"
                  class="w-2 rounded-xs"
                  :class="result === 'W' ? 'h-4.5 bg-win' : 'h-2.25 bg-loss'"
                />
              </span>
            </td>
            <td class="max-md:hidden">
              <template v-if="champion.community">
                {{ formatSigned(Math.round(champion.winrate - champion.community.winrate)) }} pts
                <small>
                  {{ formatPercent(champion.community.winrate) }} en {{ plural(champion.community.games, "game") }}
                </small>
              </template>
              <span v-else class="text-muted">Seul à le jouer</span>
            </td>
          </tr>
        </tbody>
      </table>
      <button v-if="rare.length" type="button" class="mt-4 btn-quiet" @click="unfolded = !unfolded">
        {{ unfolded ? "Masquer" : "Afficher" }} {{ plural(rare.length, "champion") }} à moins de {{ MIN_GAMES }} games
      </button>
    </section>
  </div>
</template>

<style scoped>
@reference "~/assets/css/main.css";

th {
  @apply px-1 font-normal md:px-2.5;
}
td {
  @apply px-1 py-2 md:px-2.5;
}
td small {
  @apply block text-sm font-normal text-muted max-[360px]:hidden;
}
.share {
  animation: open 450ms var(--ease-out);
  transform-origin: left;
}
@keyframes open {
  from {
    opacity: 0;
    transform: scaleX(0.6);
  }
}
</style>
