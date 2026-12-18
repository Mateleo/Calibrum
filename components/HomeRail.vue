<script lang="ts" setup>
const { data: day } = useFetch("/api/potd", { lazy: true })
const { data: games } = useFetch("/api/lastgames", { lazy: true })
// The predictions call a slow outside service: never hold the page for them.
const { data: predictions } = useFetch("/api/predictions", { lazy: true, server: false })

const PLAYER_OF_THE_YEAR = {
  year: 2026,
  name: "Saxuralle",
  champion: 51,
  text: "1\u00a0453 games et +3\u00a0129 LP sur la saison"
}

const best = computed(() => [day.value?.best, day.value?.worst].filter((player) => !!player))
/** Four biggest gains and four biggest losses, drawn on one shared axis. */
const bars = computed(() => {
  const all = predictions.value ?? []
  const shown = all.length > 8 ? [...all.slice(0, 4), ...all.slice(-4)] : all
  const up = Math.max(0, ...shown.map((p) => p.value))
  const down = Math.max(0, ...shown.map((p) => -p.value))
  const unit = 76 / (up + down || 1)
  return shown.map((p) => ({
    ...p,
    left: (p.value > 0 ? down : down + p.value) * unit,
    width: Math.abs(p.value) * unit,
    label: (down + Math.max(0, p.value)) * unit
  }))
})
</script>

<template>
  <aside class="grid content-start gap-12 md:grid-cols-2 xl:grid-cols-1">
    <section>
      <h2 class="mb-4">Joueurs du jour</h2>
      <MediaRow
        v-for="player in best"
        :key="player.player"
        size="lg"
        :image="player.profileIcon"
        :to="player.player"
        :title="player.player"
        :detail="`${player.wins} V, ${player.losses} D`"
        :value="`${formatSigned(player.gain)} LP`"
        :tone="player.gain"
      />
      <p v-if="day && !best.length" class="text-muted">Aucune game depuis 24 heures.</p>
    </section>

    <section>
      <h2 class="mb-4">Dernières games</h2>
      <TransitionGroup name="rows" tag="ul">
        <li v-for="game in games ?? []" :key="game.player + game.date">
          <MediaRow
            :image="game.championId ? championIcon(game.championId) : undefined"
            :alt="championName(game.championName)"
            :to="game.player"
            :title="game.player"
            :detail="`${game.kill}/${game.death}/${game.assist}, ${timeAgo(game.date)}`"
            :value="formatSigned(game.lastUpdateDiff)"
            :tone="game.lastUpdateDiff"
          />
        </li>
      </TransitionGroup>
      <p v-if="games && !games.length" class="text-muted">La liste reprend à la prochaine game classée d'un membre.</p>
    </section>

    <section>
      <h2 class="mb-4">Prédictions à 10 jours</h2>
      <ul>
        <li
          v-for="bar in bars"
          :key="bar.name"
          class="grid grid-cols-[minmax(0,7.2rem)_1fr] items-center gap-3 py-1 leading-[22px]"
        >
          <NuxtLink
            :to="`/player/${encodeURIComponent(bar.player)}`"
            :title="bar.name"
            class="truncate hover:underline"
          >
            {{ bar.player }}
          </NuxtLink>
          <span class="relative h-5.5">
            <i
              class="bar absolute top-[5px] h-3"
              :class="bar.value > 0 ? 'origin-left rounded-r bg-win' : 'origin-right rounded-l bg-loss'"
              :style="{ left: `${bar.left}%`, width: `${bar.width}%` }"
            />
            <b class="absolute pl-2 text-[0.9375rem] font-medium" :style="{ left: `${bar.label}%` }">
              {{ formatSigned(bar.value) }}
            </b>
          </span>
        </li>
      </ul>
      <p v-if="predictions && !bars.length" class="text-muted">Pas assez de games récentes pour une prédiction.</p>
    </section>

    <section>
      <h2 class="mb-4">Joueur de l'année {{ PLAYER_OF_THE_YEAR.year }}</h2>
      <NuxtLink
        :to="`/player/${PLAYER_OF_THE_YEAR.name}`"
        class="group relative block h-52 overflow-hidden rounded-lg bg-card"
      >
        <NuxtImg
          :src="championSplash(PLAYER_OF_THE_YEAR.champion)"
          width="700"
          format="webp"
          alt=""
          loading="lazy"
          class="size-full object-cover object-[60%_20%] transition-transform duration-400 ease-out group-hover:scale-104"
        />
        <div
          class="absolute inset-0 flex flex-col justify-end bg-linear-to-b from-transparent from-30% to-background/95 to-85% p-4"
        >
          <h3 class="text-2xl">{{ PLAYER_OF_THE_YEAR.name }}</h3>
          <p>{{ PLAYER_OF_THE_YEAR.text }}</p>
        </div>
      </NuxtLink>
    </section>
  </aside>
</template>

<style scoped>
.bar {
  animation: grow 400ms var(--ease-out) backwards;
}
@keyframes grow {
  from {
    transform: scaleX(0);
  }
}
</style>
