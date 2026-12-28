<script setup lang="ts">
// not awaited by the server: right after a deploy, computing them takes over 30 seconds
const { data: predictions } = useLazyFetch("/api/predictions", { server: false })

/** The 4 best then the 4 worst, from the highest to the lowest. */
const shown = computed(() => {
  const all = predictions.value ?? []
  return [...all.slice(0, 4), ...all.slice(-4)]
})
</script>

<template>
  <CommonInnerTitleSection title="Predictions (10 days)">
    <div v-if="predictions?.length === 0">No predictions</div>
    <div
      v-else
      v-for="(account, index) in shown"
      :key="index"
      class="flex flex-nowrap items-center justify-between border-b-2 border-gray-900 px-3 py-2 last:border-b-0 last:pb-0"
    >
      <div class="py-1">
        <NuxtLink
          :to="`/player/${account.player.name}`"
          class="text-lg font-semibold transition-colors ease-in-out hover:text-cyan-400"
          >{{ account.name }}</NuxtLink
        >
      </div>
      <div
        class="w-[60px] cursor-pointer rounded-full py-1 text-center text-sm font-semibold shadow-sm shadow-green-900 transition-colors ease-in-out"
        :class="
          account.prediction.toString()[0] != '-'
            ? ['bg-green-500 shadow-green-900 hover:border-2 hover:border-green-500 hover:bg-green-800']
            : ['bg-red-500 shadow-red-900 hover:border-2 hover:border-red-400 hover:bg-red-800']
        "
      >
        {{ ["", "+"][+(account.prediction > 0)] + account.prediction }} LP
      </div>
    </div>
  </CommonInnerTitleSection>
</template>
