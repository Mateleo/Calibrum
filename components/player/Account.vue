<script setup lang="ts">
import dayjs from "dayjs"

const props = defineProps<{ account: AccountResponse; prediction: number[] }>()
const { account } = toRefs(props)

const currentRankUpdate = computed(() => {
  const latestUpdate = account.value.lpUpdates.at(0)
  if (latestUpdate) return latestUpdate

  if (account.value.tier && account.value.rank) {
    return {
      date: new Date().toISOString(),
      tier: account.value.tier,
      rank: account.value.rank,
      LP: account.value.LP ?? 0
    }
  }
})

const peakRankUpdate = computed(() => {
  const [firstUpdate, ...otherUpdates] = account.value.lpUpdates
  if (!firstUpdate) return currentRankUpdate.value

  return otherUpdates.reduce(
    (peakUpdate, currentUpdate) => (currentUpdate.LPC > peakUpdate.LPC ? currentUpdate : peakUpdate),
    firstUpdate
  )
})

const chartUpdates = computed(() => {
  const lpUpdates = account.value.lpUpdates.toReversed().map((update) => ({ ...update, prediction: false }))
  const latestUpdate = lpUpdates.at(-1)

  if (!latestUpdate || lpUpdates.length <= 20) return lpUpdates

  const predictedUpdates = props.prediction.map((prediction, index) => {
    const { tier, rank, LP } = fromLPC(prediction)
    return {
      ...latestUpdate,
      date: dayjs(latestUpdate.date)
        .add(index + 1, "day")
        .toISOString(),
      tier,
      rank,
      LP: Math.floor(LP),
      LPC: prediction,
      prediction: true
    }
  })

  return [...lpUpdates, ...predictedUpdates]
})
</script>
<template>
  <div class="mt-4 flex flex-col gap-4">
    <div class="flex flex-col gap-8 md:flex-row">
      <div class="flex shrink-0 flex-col">
        <PlayerRank
          :lpUpdate="currentRankUpdate"
          :title="'Current Rank'"
          :wins="account.wins ?? 0"
          :losses="account.losses ?? 0"
          :player="account.name"
        />
        <PlayerRank
          :lpUpdate="peakRankUpdate"
          :title="'Peak Rank'"
          :wins="account.wins ?? 0"
          :losses="account.losses ?? 0"
          class="mt-8"
        />
      </div>
      <div class="flex w-full flex-col">
        <CommonTitleSection title="Rank History" class="h-[250px] md:h-full">
          <ClientOnly v-if="chartUpdates.length > 0">
            <LazyPlayerGraph :lp-updates="chartUpdates" />
          </ClientOnly>
          <p v-else class="flex h-full items-center justify-center text-sm text-white/40">No ranked history yet.</p>
        </CommonTitleSection>
      </div>
    </div>
    <div class="flex flex-col gap-8 md:flex-row">
      <CommonTitleSection title="Account Activity" class="size-full">
        <LazyHeatmap :key="props.account.id" :id="props.account.id"></LazyHeatmap>
      </CommonTitleSection>
    </div>
  </div>
</template>
