<script lang="ts" setup>
const props = defineProps<{ value: number; format?: (value: number) => string }>()
const reduced = useMediaQuery("(prefers-reduced-motion: reduce)")
const current = useTransition(() => props.value, { duration: 350, easing: [0.22, 1, 0.36, 1], disabled: reduced })
</script>

<template>
  <span>{{ (format ?? formatNumber)(Math.round(current)) }}</span>
</template>
