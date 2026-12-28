<script lang="ts" setup>
const {
  profileIcon = "https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/profile-icons/3890.jpg"
} = defineProps<{ role: string; profileIcon?: string }>()
</script>
<template>
  <CommonSection class="flex shrink-0 flex-col items-center gap-2 rounded-lg md:w-[300px]">
    <div class="relative flex justify-center">
      <NuxtImg
        :src="profileIcon"
        sizes="100px"
        quality="90"
        format="webp"
        class="h-[100px] w-[100px] rounded-full border-2 border-teal-400 shadow-md shadow-black/70"
      />
      <div
        class="absolute right-16 -bottom-[1px] flex h-10 w-10 items-center justify-center rounded-full border-2 border-teal-400 bg-blue-900 text-xs font-extrabold"
      >
        <NuxtImg :src="`img/positions/${role}.svg`" class="w-[50%]" />
      </div>
    </div>
    <h1 class="text-center text-2xl font-semibold">
      <slot />
    </h1>
  </CommonSection>
</template>
