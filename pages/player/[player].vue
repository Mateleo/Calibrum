<script lang="ts" setup>
const route = useRoute("player-player")
const { data: player, error } = await useFetch(() => `/api/player/${encodeURIComponent(route.params.player)}`)
if (error.value || !player.value) {
  throw createError({ statusCode: error.value?.statusCode ?? 404, statusMessage: "Player not found", fatal: true })
}

const tabs = [
  { key: "profil", label: "Profil" },
  { key: "champions", label: "Champions" },
  ...(isWrappedSeason() ? [{ key: "wrapped", label: `Wrapped ${WRAPPED_YEAR}` }] : [])
]
const tab = computed(() => tabs.find(({ key }) => key === route.query.tab)?.key ?? "profil")

const accountIndex = ref(0)
const account = computed(() => player.value!.accounts[accountIndex.value])

const peak = computed(() =>
  account.value?.lpUpdates.reduce<LpUpdate | undefined>((top, u) => (!top || u.LPC > top.LPC ? u : top), undefined)
)

/** Splash art of the champion this account plays most. */
const mainChampion = computed(() => {
  const games = new Map<number, number>()
  for (const { championId } of account.value?.lpUpdates ?? []) {
    if (championId) games.set(championId, (games.get(championId) ?? 0) + 1)
  }
  return [...games].toSorted((a, b) => b[1] - a[1])[0]?.[0]
})

useSeoMeta({
  title: () => player.value?.name,
  ogTitle: () => `${player.value?.name} sur Calibrum`,
  description: () => `Rang, historique de LP et champions de ${player.value?.name}, joueur de 4eSport.`,
  ogDescription: () => `Rang, historique de LP et champions de ${player.value?.name}, joueur de 4eSport.`,
  ogImage: () => `https://calibrum.4esport.fr${tierImage(account.value?.tier ?? "iron")}`
})
</script>

<template>
  <div v-if="player">
    <!-- Pulled up under the header so the splash art fills the top of the page. -->
    <div class="relative -mt-42 overflow-hidden pt-42 md:-mt-20 md:pt-20">
      <Transition name="fade">
        <NuxtImg
          v-if="mainChampion"
          :key="mainChampion"
          :src="championSplash(mainChampion)"
          width="1280"
          format="webp"
          alt=""
          class="splash absolute inset-x-0 top-0 h-[470px] w-full object-cover object-[50%_18%] opacity-50 md:left-[30%] md:h-full md:w-[70%] md:opacity-75"
        />
      </Transition>
      <div class="relative wrap">
        <h1 class="pt-32 text-[clamp(2.4rem,1.4rem+4vw,4.75rem)] leading-none break-words md:pt-14">
          {{ player.name }}
        </h1>
        <p class="mt-3 flex gap-3 text-[1.0625rem]">
          {{ ROLES[player.role]
          }}{{ player.place ? `, ${player.place === 1 ? "1er" : `${player.place}e`} du ladder` : "" }}
          <LiveDot v-if="player.isLive" />
        </p>

        <div class="mt-7 mb-6 flex min-h-30 flex-wrap items-center gap-x-5 gap-y-3.5">
          <template v-if="account?.tier">
            <Transition name="swap" mode="out-in">
              <img :key="account.tier" :src="tierImage(account.tier)" alt="" class="w-23 md:w-33" />
            </Transition>
            <div>
              <p class="text-2xl leading-tight font-[560] md:text-3xl">
                {{ tierLabel(account.tier) }} {{ isApex(account.tier) ? "" : account.rank }}
                <TweenNumber :value="account.LP ?? 0" /> LP
              </p>
              <p class="text-muted">
                <TweenNumber :value="account.wins ?? 0" /> V, <TweenNumber :value="account.losses ?? 0" /> D,
                {{ formatWinrate(account.wins ?? 0, account.losses ?? 0) }} de winrate
              </p>
            </div>
            <div v-if="peak" class="flex items-center gap-3.5 max-md:w-full md:ml-7">
              <img :src="tierImage(peak.tier)" alt="" class="w-15 max-md:mx-4 md:w-19" />
              <div>
                <p>Peak le {{ formatDate(peak.date) }}</p>
                <p class="font-semibold">{{ formatRank(peak.tier, peak.rank, peak.LP) }}</p>
              </div>
            </div>
          </template>
          <p v-else class="text-2xl font-[560]">Pas encore classé cette saison</p>
        </div>

        <SlideGroup :active="tab" line role="tablist" class="flex flex-wrap gap-x-7 border-b border-border">
          <NuxtLink
            v-for="{ key, label } in tabs"
            :key="key"
            :to="{ query: key === 'profil' ? {} : { tab: key } }"
            role="tab"
            :aria-selected="tab === key"
            :data-active="tab === key"
            class="py-3 text-[1.0625rem] font-medium transition-colors hover:text-foreground"
            :class="tab === key ? 'text-foreground' : 'text-muted'"
          >
            {{ label }}
          </NuxtLink>
        </SlideGroup>
      </div>
    </div>

    <Transition name="swap" mode="out-in">
      <PlayerWrapped v-if="tab === 'wrapped'" :name="player.name" />
      <div v-else-if="account" :key="tab" class="wrap">
        <div class="flex flex-wrap items-center gap-2 pt-5">
          <SlideGroup
            :active="accountIndex"
            role="group"
            aria-label="Comptes"
            class="flex flex-wrap gap-2 max-md:w-full"
          >
            <button
              v-for="(item, index) in player.accounts"
              :key="item.id"
              type="button"
              :aria-pressed="index === accountIndex"
              :data-active="index === accountIndex"
              class="flex min-h-11 items-center gap-2.5 rounded-lg py-1 pr-3.5 pl-1.5 text-left transition hover:bg-card/60 active:scale-[0.98] max-md:w-full"
              @click="accountIndex = index"
            >
              <NuxtImg :src="item.profileIcon" width="76" height="76" format="webp" alt="" class="size-8.5 avatar" />
              <span> {{ item.name }} <span class="text-muted">niv. {{ item.sumonerLvl }}</span> </span>
            </button>
          </SlideGroup>
          <a
            :href="`https://www.op.gg/summoners/euw/${encodeURIComponent(account.name.replace('#', '-'))}`"
            target="_blank"
            rel="noopener"
            class="py-2.5 link md:ml-auto"
          >
            Voir sur OP.GG
          </a>
        </div>
        <Transition name="swap" mode="out-in">
          <PlayerChampionPool v-if="tab === 'champions'" :key="account.id" :account-id="account.id" />
          <PlayerProfile v-else :key="account.name" :account="account" />
        </Transition>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.splash {
  mask: linear-gradient(90deg, transparent, #000 45%), linear-gradient(#000 45%, transparent);
  mask-composite: intersect;
}
</style>
