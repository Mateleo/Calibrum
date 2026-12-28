<script setup lang="ts">
const { data: players } = await useLazyFetch("/api/potd")
</script>
<template>
  <CommonInnerTitleSection v-if="players" title="Players of the day">
    <div class="flex items-start justify-evenly font-semibold">
      <MainPlayersOfTheDayCard v-bind="players.bestPlayer" />
      <MainPlayersOfTheDayCard v-bind="players.worstPlayer" />
    </div>
  </CommonInnerTitleSection>
</template>
