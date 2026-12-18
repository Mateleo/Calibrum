<script lang="ts" setup>
import type { PlayerAccount } from "~/utils/api"

const props = defineProps<{ account: PlayerAccount }>()
const { data: days } = useFetch(() => `/api/heatmap/${props.account.id}`, { lazy: true })
const yearGames = computed(() => Object.values(days.value ?? {}).reduce((total, games) => total + games, 0))

const shown = ref(10)
const games = computed(() => props.account.lpUpdates.filter((u) => u.championId && u.kill !== null).toReversed())
const gamesByDay = computed(() => {
  const groups = Map.groupBy(games.value, (game) => dayKey(game.date))
  let left = shown.value
  return [...groups].flatMap(([day, list]) => {
    const visible = list.slice(0, left)
    left -= visible.length
    if (!visible.length) return []
    return { day, visible, total: list.reduce((sum, game) => sum + game.lastUpdateDiff, 0) }
  })
})
</script>

<template>
  <StateBox v-if="!account.lpUpdates.length" title="Aucune game classée suivie" class="mt-8">
    L'historique se remplit dès la prochaine game classée de {{ account.name }}.
  </StateBox>
  <div v-else class="mt-8 grid gap-12 xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-16">
    <div class="min-w-0">
      <PlayerRankChart :account="account" />
      <section class="mt-12">
        <h2>{{ plural(yearGames, "game") }} sur un an</h2>
        <PlayerHeatmap :days="days ?? {}" class="mt-4" />
      </section>
    </div>
    <section class="max-w-xl min-w-0 max-xl:w-full">
      <h2 class="mb-2">Dernières games</h2>
      <p v-if="!games.length" class="text-muted">Aucune game détaillée pour l'instant.</p>
      <div v-for="{ day, visible, total } in gamesByDay" :key="day" class="mb-5">
        <h3 class="flex flex-wrap justify-between gap-x-4 py-1.5 text-base font-medium text-muted">
          <span>{{ formatDate(day) }}</span>
          <span>{{ formatSigned(total) }} LP sur la journée</span>
        </h3>
        <TransitionGroup name="rows" tag="ul">
          <li v-for="game in visible" :key="game.date">
            <MediaRow
              :image="championIcon(game.championId!)"
              :title="championName(game.championName)"
              :detail="`${game.kill}/${game.death}/${game.assist}`"
              :value="`${formatSigned(game.lastUpdateDiff)} LP`"
              :tone="game.lastUpdateDiff"
            />
          </li>
        </TransitionGroup>
      </div>
      <button v-if="shown < games.length" type="button" class="btn-quiet" @click="shown += 20">
        Afficher 20 games de plus
      </button>
    </section>
  </div>
</template>
