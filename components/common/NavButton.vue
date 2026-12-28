<script lang="ts" setup>
defineProps<{ active: boolean }>()
</script>
<template>
  <button
    class="border-b-[4px] px-2 font-semibold transition-colors ease-in hover:border-cyan-300"
    :class="active ? 'border-cyan-300 text-white/90' : 'border-transparent text-white/80'"
  >
    <slot />
  </button>
</template>
