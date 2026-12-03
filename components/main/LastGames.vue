<script setup lang="ts">
const { data: lastGames } = await useFetch("/api/lastgames")
</script>

<template>
  <CommonInnerTitleSection title="Last Games">
    <div v-if="!lastGames?.length">No latest updates</div>
    <div
      v-for="game in lastGames"
      :key="`${game.name}-${game.date}`"
      class="my-2 flex flex-nowrap items-center justify-between border-b-2 border-gray-900 px-3 pb-2 last:border-b-0 last:pb-0"
    >
      <div class="flex items-center gap-4">
        <NuxtImg
          v-if="game.championId"
          sizes="48px"
          quality="80"
          format="webp"
          :src="`https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/champion-icons/${game.championId}.png`"
          class="size-12 rounded-lg"
        />
        <div class="flex flex-col">
          <NuxtLink
            :to="`/player/${game.player.name}`"
            class="text-lg font-semibold transition-colors ease-in-out hover:text-cyan-400"
          >
            {{ game.name }}
          </NuxtLink>
          <NuxtTime :datetime="game.date" relative class="text-sm text-white/40" locale="en-US" />
        </div>
      </div>
      <CommonLpBadge :amount="game.lastUpdateDiff" />
    </div>
  </CommonInnerTitleSection>
</template>
