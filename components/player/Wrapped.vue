<script lang="ts" setup>
// Seasonal. To remove it: delete this file, /api/wrapped, server/utils/wrapped.ts, shared/utils/wrapped.ts,
// the `.daylight` tokens and the tab in pages/player/[player].vue.
const props = defineProps<{ name: string }>()
const { data: recap, status } = useFetch(() => `/api/wrapped/${encodeURIComponent(props.name)}`, {
  query: { year: WRAPPED_YEAR },
  lazy: true
})
const { data: players } = useFetch("/api/search", { key: "players", lazy: true, default: () => [] })
const iconOf = (name: string) => players.value.find((player) => player.name === name)?.profileIcon ?? "/img/logo.png"

const MONTHS = Array.from({ length: 12 }, (_, month) => new Date(Date.UTC(2026, month, 15)))
/** The API writes numbers like "-12" or "49,6%". */
const typeset = (text: string) => text.replace(/\s?%/, "\u00a0%").replace(/^-/, "−")

const facts = computed(() => {
  const w = recap.value!
  return [
    ["Winrate", formatPercent(w.winrate, 1)],
    ["LP nets", formatSigned(w.netLp)],
    ["Peak", w.peak?.label ?? "–"],
    ["KDA", formatKda(w.kda)],
    ["Win streak", plural(w.winStreak, "game")],
    ["Lose streak", plural(w.lossStreak, "game")],
    ["Dodges", formatNumber(w.dodges)],
    ["Kills, morts, assists", [w.kills, w.deaths, w.assists].map((n) => formatNumber(n)).join(" / ")]
  ]
})
const dayFacts = computed(() => {
  const { busiestDay, bestDay, nightShare } = recap.value!
  return [
    busiestDay && [`Plus grosse journée, ${formatDate(busiestDay.date)}`, plural(busiestDay.games, "game")],
    bestDay && [`Meilleure journée, ${formatDate(bestDay.date)}`, `${formatSigned(bestDay.lp)} LP`],
    ["Entre minuit et 6 h", `${formatPercent(nightShare, 1)} de tes games`]
  ].filter((fact) => !!fact)
})
</script>

<template>
  <div v-if="status === 'error'" class="wrap mt-8">
    <StateBox :title="`Pas de Wrapped ${WRAPPED_YEAR} pour ${name}`">
      Aucune game classée suivie cette année. On se retrouve en {{ WRAPPED_YEAR + 1 }} ?
    </StateBox>
  </div>
  <div v-else-if="!recap" class="daylight min-h-screen bg-background" role="status" aria-label="Chargement" />
  <div v-else class="daylight -mb-20 bg-background pt-10 pb-20 text-foreground md:pt-16">
    <div class="wrap grid gap-16 md:gap-24">
      <section>
        <div class="flex flex-wrap items-end gap-x-12 gap-y-6">
          <TweenNumber
            :value="recap.games"
            class="rise text-[min(14rem,4vw+15vw)] leading-[0.8] font-semibold tracking-[-0.05em] whitespace-nowrap normal-nums"
          />
          <div class="max-w-xl">
            <h2 class="big">games en {{ recap.year }}. {{ recap.persona.title }}.</h2>
            <p class="mt-2 text-lg">{{ typeset(recap.persona.text) }}</p>
          </div>
        </div>
        <dl class="facts">
          <div v-for="[label, value] in facts" :key="label">
            <dt>{{ label }}</dt>
            <dd>{{ value }}</dd>
          </div>
        </dl>
      </section>

      <section>
        <h2 class="big">
          {{ formatNumber(recap.months[recap.busiestMonth]) }} games rien qu'en
          {{ formatDate(MONTHS[recap.busiestMonth], { month: "long" }) }}
        </h2>
        <div class="mt-8 flex h-48 items-stretch gap-1 md:h-60 md:gap-2">
          <div
            v-for="(games, month) in recap.months"
            :key="month"
            class="flex min-w-0 flex-1 flex-col items-center justify-end text-[0.8125rem] md:text-[0.9375rem]"
            :class="{ 'font-semibold': month === recap.busiestMonth }"
          >
            {{ games || "" }}
            <i
              class="month my-1.5 w-full max-w-18 rounded-t"
              :class="month === recap.busiestMonth ? 'bg-foreground' : 'bg-[#86a9af]'"
              :style="{ height: `${(games / recap.months[recap.busiestMonth]) * 72}%`, '--delay': `${month * 25}ms` }"
            />
            {{ formatDate(MONTHS[month], { month: "short" }).replace(".", "") }}
          </div>
        </div>
        <dl class="facts">
          <div v-for="[label, value] in dayFacts" :key="label">
            <dt>{{ label }}</dt>
            <dd>{{ value }}</dd>
          </div>
        </dl>
      </section>

      <section v-if="recap.champions.length">
        <h2 class="big">{{ plural(recap.diversity, "champion") }}, un seul main</h2>
        <div class="mt-6 grid items-center gap-6 md:grid-cols-[3fr_2fr] md:gap-12">
          <figure class="relative aspect-video overflow-hidden rounded-lg">
            <NuxtImg
              :src="championSplash(recap.champions[0].id)"
              width="1280"
              format="webp"
              alt=""
              class="size-full object-cover"
            />
            <figcaption
              class="absolute inset-x-0 bottom-0 bg-linear-to-b from-transparent to-[#0a1d24e6] px-6 pt-12 pb-4 text-white"
            >
              <b class="block text-3xl font-[560]">{{ championName(recap.champions[0].name) }}</b>
              {{ plural(recap.champions[0].games, "game") }}, {{ formatPercent(recap.champions[0].winrate, 1) }} de
              winrate, {{ formatKda(recap.champions[0].kda) }} de KDA
            </figcaption>
          </figure>
          <div>
            <MediaRow
              v-for="champion in recap.champions.slice(1)"
              :key="champion.id"
              :image="championIcon(champion.id)"
              :title="championName(champion.name)"
              :detail="`${plural(champion.games, 'game')}, ${formatKda(champion.kda)} de KDA`"
              :value="formatPercent(champion.winrate)"
            />
            <MediaRow
              v-if="recap.bestGame?.championId"
              class="mt-4 border-t border-border pt-5"
              :image="championIcon(recap.bestGame.championId)"
              title="Ta game de l'année"
              :detail="`${championName(recap.bestGame.championName)}, ${formatDate(recap.bestGame.date)}`"
              :value="`${recap.bestGame.kill}/${recap.bestGame.death}/${recap.bestGame.assist}`"
            />
          </div>
        </div>
      </section>

      <section v-if="recap.twin" class="grid items-center gap-6 md:grid-cols-[auto_1fr] md:gap-12">
        <div class="flex">
          <NuxtImg
            v-for="(player, index) in [name, recap.twin.name]"
            :key="player"
            :src="iconOf(player)"
            width="230"
            height="230"
            format="webp"
            alt=""
            class="w-[min(230px,40vw)] rounded-2xl border-6 border-background"
            :class="{ '-ml-5': index }"
          />
        </div>
        <div>
          <h2 class="big">Ton jumeau Calibrum est {{ recap.twin.name }}, à {{ formatPercent(recap.twin.match) }}</h2>
          <p v-if="recap.twin.shared.length" class="mt-3 max-w-[46ch] text-lg">
            Vous jouez tous les deux {{ recap.twin.shared.map((champion) => championName(champion.name)).join(", ")
            }}{{ recap.twin.sameTime ? `, surtout ${recap.twin.sameTime}` : "" }}.
          </p>
          <p class="mt-3 text-lg text-muted">
            Son profil : {{ recap.twin.persona }}. {{ plural(recap.twin.games, "game") }},
            {{ formatPercent(recap.twin.winrate) }} de winrate.
          </p>
          <NuxtLink
            :to="`/player/${encodeURIComponent(recap.twin.name)}?tab=wrapped`"
            class="mt-4 btn hover:bg-foreground/85"
          >
            Voir son Wrapped
          </NuxtLink>
        </div>
      </section>

      <section>
        <h2 class="big">Ta place parmi {{ recap.players }} joueurs</h2>
        <ul class="mt-6">
          <li
            v-for="stat in recap.highlights"
            :key="stat.key"
            class="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 border-t border-border py-3 md:grid-cols-[10rem_9.5rem_1fr_8rem]"
          >
            <span>{{ stat.label }}</span>
            <b class="font-semibold">{{ typeset(stat.value) }}</b>
            <span
              v-if="stat.rank"
              aria-hidden="true"
              class="relative mx-2 h-5 before:absolute before:inset-x-0 before:top-[9px] before:border-t-2 before:border-[#86a9af] max-md:col-span-2 max-md:row-start-2"
            >
              <i
                class="absolute top-0.5 -ml-2 size-4 rounded-full bg-foreground ring-2 ring-background"
                :style="{ left: `${(1 - (stat.rank - 1) / Math.max(1, recap.players - 1)) * 100}%` }"
              />
            </span>
            <span class="max-md:col-span-2 max-md:text-muted md:col-start-4 md:text-right">
              {{
                stat.rank ? `${stat.rank === 1 ? "1er" : `${stat.rank}e`} sur ${recap.players}` : "moins de 20 games"
              }}
            </span>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<style scoped>
@reference "~/assets/css/main.css";

.big {
  @apply text-[clamp(1.6rem,1.2rem+1.4vw,2.25rem)];
}
.facts {
  @apply mt-10 grid grid-cols-2 gap-x-14 gap-y-5 md:flex md:flex-wrap;

  div:last-child {
    @apply max-md:col-span-2;
  }
  dt {
    @apply text-muted;
  }
  dd {
    @apply text-[1.375rem] leading-snug font-[560] break-words md:text-[1.625rem];
  }
}
.rise {
  animation: rise 400ms var(--ease-out);
}
.month {
  transform-origin: bottom;
  animation: raise 400ms var(--ease-out) var(--delay) backwards;
}
@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
}
@keyframes raise {
  from {
    transform: scaleY(0);
  }
}
</style>
