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
  <div>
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

    <div v-else class="flex flex-col gap-4 md:gap-6">
      <!-- Hero -->
      <section
        class="reveal relative rounded-lg bg-linear-to-br from-[#08bcd5]/15 via-[#22262b] to-[#22262b] p-4 md:p-6"
      >
        <SnowCap />
        <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p class="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#08bcd5] uppercase">
              <Icon name="lucide:snowflake" class="size-3.5" /> Calibrum Wrapped {{ w.year }}
            </p>
            <h2 class="mt-1 text-3xl font-bold break-words md:text-4xl">{{ w.name }}</h2>
          </div>
          <PixelSnowman class="hidden w-14 shrink-0 self-end md:ml-auto md:block" />
          <div class="tile md:max-w-sm">
            <span class="eyebrow">Ton profil de l'année</span>
            <span class="text-xl font-bold text-[#08bcd5]">{{ w.persona.title }}</span>
            <span class="text-sm text-white/60">{{ w.persona.text }}</span>
          </div>
        </div>
        <dl class="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4">
          <div
            v-for="stat in [
              { label: 'Parties', value: w.games.toLocaleString('fr-FR') },
              { label: 'Victoires', value: `${fr(w.winrate)}%` },
              { label: 'LP nets', value: signed(w.netLp) },
              { label: 'Peak', value: w.peak?.label ?? '-' }
            ]"
            :key="stat.label"
            class="tile"
          >
            <dt class="eyebrow">{{ stat.label }}</dt>
            <dd class="text-xl font-bold md:text-2xl">{{ stat.value }}</dd>
          </div>
        </dl>
      </section>

      <!-- Months -->
      <section class="reveal card">
        <SnowCap />
        <header class="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p class="eyebrow">Chapitre 01</p>
            <h3 class="title">Ton année, mois par mois</h3>
          </div>
          <p class="text-sm text-white/60">
            Pic en <strong class="text-cyan-200">{{ MONTHS[w.busiestMonth] }}</strong> avec
            {{ w.months[w.busiestMonth] }} games
          </p>
        </header>
        <div class="flex h-36 gap-1.5 md:gap-2">
          <div v-for="(games, i) in w.months" :key="i" class="flex flex-1 flex-col items-center gap-2">
            <div class="flex w-full flex-1 items-end">
              <div
                class="grow-y w-full rounded-t bg-[#08bcd5]"
                :class="i === w.busiestMonth ? '' : 'opacity-40'"
                :style="{ height: `${Math.max((games / busiest) * 100, games ? 4 : 1)}%` }"
                :title="`${games} games`"
              />
            </div>
            <span class="text-[10px] text-white/40 md:text-xs">{{ MONTHS[i] }}</span>
          </div>
        </div>
        <div class="mt-3 grid gap-2 md:grid-cols-3">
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
        <SnowCap />
        <p class="eyebrow">Chapitre 02</p>
        <h3 class="title mb-3">Tes champions</h3>
        <div class="grid gap-2 md:grid-cols-5">
          <article
            class="relative flex min-h-56 flex-col justify-end overflow-hidden rounded-lg bg-cover bg-center p-4 md:col-span-3"
            :style="{ backgroundImage: `url(${splash(w.champions[0].id)})` }"
          >
            <div class="absolute inset-0 bg-linear-to-t from-[#22262b] via-[#22262b]/60 to-transparent" />
            <div class="relative">
              <span class="eyebrow text-cyan-100">Ton main de l'année</span>
              <h4 class="text-3xl font-bold">{{ w.champions[0].name }}</h4>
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
        <SnowCap />
        <p class="eyebrow">Chapitre 03</p>
        <h3 class="title mb-3">Tes moments forts</h3>
        <div class="grid gap-2 md:grid-cols-2">
          <div v-if="w.bestGame" class="tile flex-row! items-center gap-4! md:row-span-2">
            <NuxtImg
              :src="icon(w.bestGame.championId)"
              :alt="w.bestGame.championName ?? ''"
              sizes="80px"
              format="webp"
              class="size-16 rounded-lg"
            />
            <div class="flex flex-col">
              <span class="eyebrow">Ta game de l'année</span>
              <strong class="text-2xl">{{ w.bestGame.kill }}/{{ w.bestGame.death }}/{{ w.bestGame.assist }}</strong>
              <span class="text-sm text-white/50">
                {{ w.bestGame.championName }} · {{ fr(w.bestGame.kda) }} KDA · {{ day(w.bestGame.date) }}
              </span>
            </div>
          </div>
          <div class="grid grid-cols-3 gap-2 md:col-start-2">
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

      <!-- Twin -->
      <section v-if="w.twin" class="reveal card">
        <SnowCap />
        <PixelCat class="absolute! -top-9 right-6 z-10 w-9" />
        <p class="eyebrow">Chapitre 04</p>
        <h3 class="title mb-3">Ton jumeau Calibrum</h3>
        <div class="grid gap-2 md:grid-cols-5">
          <NuxtLink
            :to="`/player/${encodeURIComponent(w.twin.name)}?tab=wrapped`"
            class="tile items-center justify-center gap-2! py-5! text-center transition-colors hover:bg-white/[0.07] md:col-span-2"
          >
            <span class="text-sm text-white/50">{{ w.name }} &amp;</span>
            <strong class="text-2xl">{{ w.twin.name }}</strong>
            <span class="text-4xl font-bold text-[#08bcd5]">{{ w.twin.match }}%</span>
            <span class="eyebrow">de ressemblance</span>
          </NuxtLink>
          <div class="flex flex-col gap-2 md:col-span-3">
            <div v-if="w.twin.shared.length" class="tile flex-row! items-center gap-3!">
              <div class="flex -space-x-2">
                <NuxtImg
                  v-for="c in w.twin.shared"
                  :key="c.id"
                  :src="icon(c.id)"
                  :alt="c.name"
                  sizes="36px"
                  format="webp"
                  class="size-9 rounded-full ring-2 ring-[#22262b]"
                />
              </div>
              <span class="text-sm text-white/70">
                Vous jouez tous les deux
                <strong class="text-white">{{ w.twin.shared.map((c) => c.name).join(", ") }}</strong>
              </span>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div class="tile">
                <span class="eyebrow">Son profil</span>
                <strong>{{ w.twin.persona }}</strong>
              </div>
              <div class="tile">
                <span class="eyebrow">Sa saison</span>
                <strong>{{ fr(w.twin.games) }} games · {{ fr(w.twin.winrate) }}%</strong>
              </div>
            </div>
            <div class="tile">
              <span class="text-sm text-white/70">
                <template v-if="w.twin.sameTime">
                  Et vous lancez vos games au même moment : surtout
                  <strong class="text-white">{{ w.twin.sameTime }}</strong>.
                </template>
                <template v-else
                  >Par contre, vous ne jouez pas aux mêmes heures. Vous ne vous croiserez jamais en file.</template
                >
              </span>
            </div>
          </div>
        </div>
      </section>

      <!-- Ranking -->
      <section class="reveal card">
        <SnowCap />
        <header class="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p class="eyebrow">Chapitre 05</p>
            <h3 class="title">Ta place sur Calibrum</h3>
          </div>
        </header>
        <div class="grid grid-cols-2 gap-2 md:grid-cols-4">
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

      <div class="reveal flex items-center justify-center gap-3 py-2 text-center text-sm text-white/40">
        <PixelCat class="w-7" />
        Merci d'avoir grindé avec Calibrum en {{ w.year }}. Rendez-vous en {{ w.year + 1 }} ❄️
      </div>
    </div>
  </div>
</template>

<style scoped>
@reference "~/assets/css/main.css";

/* Same look as CommonInnerTitleSection: flat #22262b panel, cyan title */
.card {
  @apply relative rounded-lg bg-[#22262b] p-4;
}
.title {
  @apply text-xl font-semibold text-[#08bcd5];
}
.tile {
  @apply flex flex-col gap-0.5 rounded-lg bg-white/[0.04] p-3;
}
.eyebrow {
  @apply text-[11px] font-medium tracking-wider text-white/40 uppercase;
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
