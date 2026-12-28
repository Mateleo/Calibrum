<script setup lang="ts">
const { padding = true } = defineProps<{ title: string; padding?: boolean; player?: string }>()
</script>
<template>
  <div class="flex flex-col">
    <div class="mb-2 flex items-center justify-between">
      <div class="border-l-4 border-l-[#08bcd5] pl-4 font-semibold">{{ title }}</div>
      <a
        v-if="player"
        target="_blank"
        :href="`https://www.op.gg/summoners/euw/${player.replace('#', '-')}`"
        class="rounded-sm border border-sky-400/70 p-1 text-sm font-bold hover:bg-sky-400"
        >OP.GG</a
      >
    </div>
    <CommonSection class="h-full rounded-lg" :padding="padding">
      <slot></slot>
    </CommonSection>
  </div>
</template>
