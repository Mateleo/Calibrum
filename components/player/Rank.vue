<script setup lang="ts">
import dayjs from "dayjs"

const props = defineProps<{
  lpUpdate?: Pick<LpUpdateResponse, "date" | "tier" | "rank" | "LP">
  title: string
  wins: number
  losses: number
  player?: string
}>()

const lpUpdate = computed(
  () => props.lpUpdate ?? ({ date: new Date().toISOString(), tier: "IRON", rank: "IV", LP: 1 } as const)
)
const winRate = computed(() => {
  const games = props.wins + props.losses
  return games === 0 ? 0 : Math.round((props.wins / games) * 1000) / 10
})
</script>
<template>
  <div>
    <CommonTitleSection :title="title" :padding="false" :player="player">
      <div class="h-[105px] overflow-hidden">
        <Transition name="fade">
          <div class="flex items-center justify-between" :key="lpUpdate.date">
            <NuxtImg
              :src="`img/new_emblems/${lpUpdate.tier.toLocaleLowerCase()}.png`"
              sizes="160px"
              quality="70"
              format="webp"
              class="h-[112px] w-[155px] object-cover opacity-70"
              :alt="`${lpUpdate.tier} rank emblem`"
            ></NuxtImg>
            <div class="flex w-[140px] flex-col justify-center p-4 text-right text-sm leading-4">
              <p class="font-semibold">{{ lpUpdate.rank }} {{ lpUpdate.tier }}</p>
              <p class="font-semibold">{{ lpUpdate.LP }} LP</p>
              <p>{{ wins }}/{{ losses }} ({{ winRate }}%)</p>
              <p class="text-white/70">{{ dayjs(lpUpdate.date).format("DD/MM") }}</p>
            </div>
          </div>
        </Transition>
      </div>
    </CommonTitleSection>
  </div>
</template>
<style scoped>
.fade-enter-active {
  transition: all 0.8s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
