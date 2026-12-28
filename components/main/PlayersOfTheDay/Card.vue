<script setup lang="ts">
const props = defineProps<{
  player: string
  gains: number
  profileIcon: string
  shortHisto: Array<{ lastUpdateDiff: number; date: string }>
}>()

const wins = computed<number>(() => props.shortHisto.filter((game) => game.lastUpdateDiff > 0).length)
const losses = computed<number>(() => props.shortHisto.filter((game) => game.lastUpdateDiff < 0).length)
</script>
<template>
  <div class="flex flex-col items-center justify-center gap-4 text-center">
    <NuxtLink :to="`/player/${player}`" class="group flex items-center gap-4 text-[#d0d1d2]">
      <NuxtImg sizes="120px" quality="70" format="webp" class="size-[70px] rounded-lg" :src="profileIcon" />
      <div class="flex flex-col items-start gap-2">
        <p class="transition-all ease-in group-hover:text-sky-500">
          {{ player }}
        </p>
        <p class="text-sm">
          <span class="text-green-500"> {{ wins }}W </span>
          <span class="text-red-500">{{ losses }}L</span>
        </p>
      </div>
    </NuxtLink>
    <CommonLpBadge :amount="gains" />
  </div>
</template>
