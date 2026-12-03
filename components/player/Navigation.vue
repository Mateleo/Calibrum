<script lang="ts" setup>
const selected = defineModel<string>({ default: "accounts" })

const tabs = [
  { label: "ACCOUNTS", value: "accounts" },
  { label: "CHAMPION DNA", value: "champions" },
  ...(isWrappedSeason() ? [{ label: `❄ WRAPPED ${WRAPPED_YEAR}`, value: "wrapped" }] : [])
]
</script>

<template>
  <nav class="flex h-[40px] gap-2 overflow-x-auto text-sm whitespace-nowrap">
    <CommonNavButton
      v-for="tab in tabs"
      :key="tab.value"
      :active="selected === tab.value"
      :class="{ 'text-cyan-100': tab.value === 'wrapped' }"
      @click="selected = tab.value"
    >
      {{ tab.label }}
    </CommonNavButton>
  </nav>
</template>
