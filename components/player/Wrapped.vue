<script lang="ts" setup>
const props = defineProps<{ playerName: string }>()

const {
  data: w,
  status,
  error
} = await useFetch(() => `/api/wrapped/${encodeURIComponent(props.playerName)}`, {
  query: { year: WRAPPED_YEAR },
  lazy: true
})

const MONTHS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"]
const CDRAGON = "https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1"

const icon = (id: number | null) => `${CDRAGON}/champion-icons/${id ?? -1}.png`
const splash = (id: number) => `https://cdn.communitydragon.org/latest/champion/${id}/splash-art/centered`
const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })
const fr = (n: number) => n.toLocaleString("fr-FR")
const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`)
const busiest = computed(() => Math.max(1, ...(w.value?.months ?? [])))

/** Colour of a ranking, from legendary (top 1%) down to the pack. */
const tone = (top: number | null) =>
  top === null
    ? "text-white/40"
    : top <= 1
      ? "text-amber-300"
      : top <= 5
        ? "text-fuchsia-300"
        : top <= 15
          ? "text-cyan-300"
          : top <= 35
            ? "text-emerald-300"
            : "text-white/70"
</script>

<template>
  <div class="mx-auto max-w-5xl">
    <div v-if="status === 'pending'" class="flex h-96 flex-col items-center justify-center gap-4 text-white/50">
      <Icon name="lucide:snowflake" class="size-10 animate-spin text-cyan-200 [animation-duration:3s]" />
      <p class="text-sm tracking-widest uppercase">On déneige tes stats…</p>
    </div>

    <div v-else-if="error || !w" class="flex h-96 flex-col items-center justify-center gap-3 p-6 text-center">
      <Icon name="lucide:cloud-snow" class="size-12 text-cyan-200/70" />
      <h3 class="text-xl font-semibold">Pas de Wrapped {{ WRAPPED_YEAR }} pour {{ playerName }}</h3>
      <p class="max-w-md text-sm text-white/50">
        {{
          error?.statusCode === 404
            ? `Aucune game classée trouvée cette année. On se retrouve en ${WRAPPED_YEAR + 1} ?`
            : "Impossible de récupérer tes stats pour le moment, réessaie plus tard."
        }}
      </p>
    </div>

    <div v-else class="flex flex-col gap-6 p-2 md:gap-8 md:p-4">
      <!-- Hero -->
      <section
        class="reveal relative overflow-hidden rounded-2xl border border-cyan-100/10 bg-linear-to-br from-[#0d3446] via-[#141c24] to-[#221a3a] p-6 md:p-12"
      >
        <div aria-hidden="true" class="absolute -top-24 -right-16 size-80 rounded-full bg-cyan-300/20 blur-3xl" />
        <div aria-hidden="true" class="absolute -bottom-32 -left-10 size-72 rounded-full bg-violet-400/10 blur-3xl" />
        <div class="relative">
          <p class="flex items-center gap-2 text-xs font-bold tracking-[0.3em] text-cyan-100/80 uppercase">
            <Icon name="lucide:snowflake" class="size-4" /> Calibrum Wrapped {{ w.year }}
          </p>
          <h2 class="mt-4 text-5xl font-bold tracking-tight break-words md:text-7xl">{{ w.name }}</h2>
          <p class="mt-3 max-w-xl text-lg text-white/60">
            Ton année {{ w.year }} sur la Faille, racontée par Calibrum.
          </p>

          <div
            class="mt-8 flex flex-col gap-2 rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur md:max-w-lg"
          >
            <span class="text-xs tracking-widest text-white/50 uppercase">Ton profil de l'année</span>
            <span class="text-2xl font-bold text-cyan-100">{{ w.persona.title }}</span>
            <span class="text-sm text-white/70">{{ w.persona.text }}</span>
          </div>

          <dl class="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
            <div
              v-for="stat in [
                { label: 'Parties', value: w.games.toLocaleString('fr-FR') },
                { label: 'Victoires', value: `${fr(w.winrate)}%` },
                { label: 'LP nets', value: signed(w.netLp) },
                { label: 'Peak', value: w.peak?.label ?? '-' }
              ]"
              :key="stat.label"
            >
              <dt class="text-xs tracking-widest text-white/50 uppercase">{{ stat.label }}</dt>
              <dd class="mt-1 text-2xl font-bold md:text-3xl">{{ stat.value }}</dd>
            </div>
          </dl>
        </div>
      </section>

      <!-- Months -->
      <section class="reveal card">
        <header class="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p class="eyebrow">Chapitre 01</p>
            <h3 class="text-2xl font-bold">Ton année, mois par mois</h3>
          </div>
          <p class="text-sm text-white/60">
            Pic en <strong class="text-cyan-200">{{ MONTHS[w.busiestMonth] }}</strong> avec
            {{ w.months[w.busiestMonth] }} games
          </p>
        </header>
        <div class="flex h-44 gap-1.5 md:gap-3">
          <div v-for="(games, i) in w.months" :key="i" class="flex flex-1 flex-col items-center gap-2">
            <div class="flex w-full flex-1 items-end">
              <div
                class="grow-y w-full rounded-t-md bg-linear-to-t from-cyan-600/50 to-cyan-200"
                :class="i === w.busiestMonth ? 'shadow-[0_0_24px] shadow-cyan-300/40' : 'opacity-45'"
                :style="{ height: `${Math.max((games / busiest) * 100, games ? 4 : 1)}%` }"
                :title="`${games} games`"
              />
            </div>
            <span class="text-[10px] text-white/40 md:text-xs">{{ MONTHS[i] }}</span>
          </div>
        </div>
        <div class="mt-6 grid gap-4 md:grid-cols-3">
          <div v-if="w.busiestDay" class="tile">
            <span class="eyebrow">Journée marathon</span>
            <strong class="text-xl">{{ w.busiestDay.games }} games</strong>
            <span class="text-sm text-white/50">le {{ day(w.busiestDay.date) }}</span>
          </div>
          <div v-if="w.bestDay" class="tile">
            <span class="eyebrow">Meilleure journée</span>
            <strong class="text-xl text-emerald-300">{{ signed(w.bestDay.lp) }} LP</strong>
            <span class="text-sm text-white/50">le {{ day(w.bestDay.date) }}</span>
          </div>
          <div class="tile">
            <span class="eyebrow">Après minuit</span>
            <strong class="text-xl">{{ fr(w.nightShare) }}%</strong>
            <span class="text-sm text-white/50">de tes games entre 0h et 6h</span>
          </div>
        </div>
      </section>

      <!-- Champions -->
      <section v-if="w.champions.length" class="reveal card">
        <p class="eyebrow">Chapitre 02</p>
        <h3 class="mb-6 text-2xl font-bold">Tes champions</h3>
        <div class="grid gap-4 md:grid-cols-5">
          <article
            class="relative flex min-h-64 flex-col justify-end overflow-hidden rounded-xl bg-cover bg-center p-5 md:col-span-3"
            :style="{ backgroundImage: `url(${splash(w.champions[0].id)})` }"
          >
            <div class="absolute inset-0 bg-linear-to-t from-[#12171c] via-[#12171c]/60 to-transparent" />
            <div class="relative">
              <span class="eyebrow text-cyan-100">Ton main de l'année</span>
              <h4 class="text-4xl font-bold">{{ w.champions[0].name }}</h4>
              <p class="mt-1 text-white/70">
                {{ w.champions[0].games }} games · {{ fr(w.champions[0].winrate) }}% WR ·
                {{ fr(w.champions[0].kda) }} KDA
              </p>
            </div>
          </article>
          <ol class="flex flex-col gap-2 md:col-span-2">
            <li v-for="(champ, i) in w.champions.slice(1)" :key="champ.id" class="tile flex-row! items-center gap-3!">
              <span class="w-4 text-sm text-white/40">{{ i + 2 }}</span>
              <NuxtImg :src="icon(champ.id)" :alt="champ.name" sizes="40px" format="webp" class="size-10 rounded-lg" />
              <div class="flex grow flex-col">
                <span class="font-semibold">{{ champ.name }}</span>
                <span class="text-xs text-white/50">{{ champ.games }} games · {{ fr(champ.kda) }} KDA</span>
              </div>
              <span class="text-sm font-semibold" :class="champ.winrate >= 50 ? 'text-emerald-300' : 'text-rose-300'">
                {{ fr(champ.winrate) }}%
              </span>
            </li>
            <li class="tile">
              <span class="text-sm text-white/60">
                <strong class="text-white">{{ w.diversity }}</strong> champions différents joués cette année
              </span>
            </li>
          </ol>
        </div>
      </section>

      <!-- Moments -->
      <section class="reveal card">
        <p class="eyebrow">Chapitre 03</p>
        <h3 class="mb-6 text-2xl font-bold">Tes moments forts</h3>
        <div class="grid gap-4 md:grid-cols-2">
          <div v-if="w.bestGame" class="tile flex-row! items-center gap-4! md:row-span-2">
            <NuxtImg
              :src="icon(w.bestGame.championId)"
              :alt="w.bestGame.championName ?? ''"
              sizes="80px"
              format="webp"
              class="size-20 rounded-xl"
            />
            <div class="flex flex-col">
              <span class="eyebrow">Ta game de l'année</span>
              <strong class="text-3xl">{{ w.bestGame.kill }}/{{ w.bestGame.death }}/{{ w.bestGame.assist }}</strong>
              <span class="text-sm text-white/50">
                {{ w.bestGame.championName }} · {{ fr(w.bestGame.kda) }} KDA · {{ day(w.bestGame.date) }}
              </span>
            </div>
          </div>
          <div class="grid grid-cols-3 gap-4 md:col-start-2">
            <div class="tile">
              <span class="eyebrow">Win streak</span>
              <strong class="text-2xl text-emerald-300">{{ w.winStreak }}</strong>
            </div>
            <div class="tile">
              <span class="eyebrow">Lose streak</span>
              <strong class="text-2xl text-rose-300">{{ w.lossStreak }}</strong>
            </div>
            <div class="tile">
              <span class="eyebrow">Dodges</span>
              <strong class="text-2xl">{{ w.dodges }}</strong>
            </div>
          </div>
          <div class="tile md:col-start-2">
            <span class="eyebrow">Sur la Faille</span>
            <span class="text-sm text-white/70">
              <strong class="text-white">{{ w.kills.toLocaleString("fr-FR") }}</strong> kills,
              <strong class="text-white">{{ w.deaths.toLocaleString("fr-FR") }}</strong> morts et
              <strong class="text-white">{{ w.assists.toLocaleString("fr-FR") }}</strong> assists, pour un KDA de
              <strong class="text-cyan-200">{{ fr(w.kda) }}</strong>.
            </span>
          </div>
        </div>
      </section>

      <!-- Ranking -->
      <section class="reveal card">
        <header class="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p class="eyebrow">Chapitre 04</p>
            <h3 class="text-2xl font-bold">Ta place sur Calibrum</h3>
          </div>
          <p class="text-sm text-white/50">Comparé à {{ w.players }} joueurs avec au moins 20 games</p>
        </header>
        <div class="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div v-for="h in w.highlights" :key="h.key" class="tile">
            <span class="eyebrow">{{ h.label }}</span>
            <strong class="truncate text-lg">{{ h.value }}</strong>
            <template v-if="h.rank">
              <span class="text-2xl font-bold" :class="tone(h.top)">#{{ h.rank }}</span>
              <div class="h-1 overflow-hidden rounded-full bg-white/10">
                <div
                  class="grow-x h-full rounded-full bg-current"
                  :class="tone(h.top)"
                  :style="{ width: `${101 - h.top!}%` }"
                />
              </div>
              <span class="text-xs text-white/40">Top {{ h.top }}%</span>
            </template>
            <span v-else class="text-xs text-white/40">Pas classé (moins de 20 games)</span>
          </div>
        </div>
      </section>

      <p class="reveal py-6 text-center text-white/50">
        Merci d'avoir grindé avec Calibrum en {{ w.year }}. Rendez-vous en {{ w.year + 1 }} ❄️
      </p>
    </div>
  </div>
</template>

<style scoped>
@reference "~/assets/css/main.css";

.card {
  @apply rounded-2xl border border-white/5 bg-[#1a2026] p-5 md:p-8;
}
.tile {
  @apply flex flex-col gap-1 rounded-xl border border-white/5 bg-white/[0.03] p-4;
}
.eyebrow {
  @apply text-[11px] font-semibold tracking-[0.2em] text-white/45 uppercase;
}

@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .reveal {
      animation: reveal linear both;
      animation-timeline: view();
      animation-range: entry 0% cover 20%;
    }
  }
  .grow-y {
    animation: grow-y 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) both;
    transform-origin: bottom;
  }
  .grow-x {
    animation: grow-x 1.4s cubic-bezier(0.2, 0.8, 0.2, 1) both;
    transform-origin: left;
  }
}

@keyframes reveal {
  from {
    opacity: 0;
    transform: translateY(2rem) scale(0.98);
  }
}
@keyframes grow-y {
  from {
    transform: scaleY(0);
  }
}
@keyframes grow-x {
  from {
    transform: scaleX(0);
  }
}
</style>
