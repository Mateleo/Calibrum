<script setup lang="ts">
const { color = "#22262b", padding = true } = defineProps<{ color?: string; padding?: boolean }>()
</script>
<template>
  <div class="min-w-min" :style="`background-color: ${color}; ${padding ? 'padding: 8px' : ''}`">
    <slot></slot>
  </div>
</template>
