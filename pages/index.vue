<script lang="ts" setup>
const { data, status, refresh } = await useFetch("/api/leaderboard", { lazy: true })
const { data: cutoff } = await useFetch("/api/cutoff", { lazy: true })

const role = ref("")
const sort = ref("rank")
const highlighted = ref<string>()

const ranked = computed(() => data.value?.players.filter((player) => player.account.tier) ?? [])
const unranked = computed(() => data.value?.players.filter((player) => !player.account.tier) ?? [])

const headline = computed(() => {
  const leader = ranked.value[0]
  if (!leader) return "Le ladder de 4eSport"
  const start = `${leader.name} mène le ladder`
  const lp = (leader.account.LPC ?? 0) - MASTER_LPC
  if (!cutoff.value) return `${start}, ${formatRank(leader.account.tier!, leader.account.rank, leader.account.LP)}`
  if (lp >= cutoff.value.chall) return `${start}, au-dessus de Challenger`
  const [goal, name] = lp >= cutoff.value.gm ? [cutoff.value.chall, "Challenger"] : [cutoff.value.gm, "Grandmaster"]
  return `${start}, à ${formatNumber(goal - lp)}\u00a0LP de ${name}`
})

useSeoMeta({ title: "Calibrum", ogTitle: "Calibrum, le ladder de 4eSport" })
</script>

<template>
  <div class="wrap">
    <div class="pt-4 md:pt-9">
      <h1 class="max-w-[30ch] text-[clamp(1.9rem,1.1rem+2.1vw,3rem)]">{{ headline }}</h1>
      <p class="mt-3 text-muted">
        SoloQ, saison 16.
        <template v-if="data?.lastGameAt">
          Dernière game le
          {{ formatDate(data.lastGameAt, { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }) }}
        </template>
      </p>
    </div>

    <StateBox v-if="status === 'error'" title="Le ladder ne répond pas" class="mt-10">
      Les rangs n'ont pas pu être chargés. Réessaie dans un instant.
      <template #action><button class="btn" @click="refresh()">Recharger le ladder</button></template>
    </StateBox>
    <div v-else-if="!data" class="mt-5" role="status" aria-label="Chargement du ladder">
      <div class="mb-12 h-[330px] animate-pulse rounded-lg bg-card md:h-[430px]" />
      <div v-for="row in 8" :key="row" class="mb-2.5 h-10 animate-pulse rounded-lg bg-card" />
    </div>
    <template v-else>
      <LpScale
        v-if="ranked.length"
        :players="ranked"
        :role="role"
        :cutoff="cutoff ?? null"
        :highlighted="highlighted"
        @tier="sort = 'rank'"
      />
      <div class="mt-8 grid gap-12 md:mt-12 xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-16">
        <Ladder
          v-model:role="role"
          v-model:sort="sort"
          :ranked="ranked"
          :unranked="unranked"
          @highlight="highlighted = $event"
        />
        <HomeRail />
      </div>
    </template>
  </div>
</template>
