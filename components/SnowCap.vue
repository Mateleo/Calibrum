<!-- A soft drift of snow resting on the top edge of its (relative) parent. -->
<script setup lang="ts">
const { active } = useSnow()
</script>

<template>
  <svg
    v-if="active"
    aria-hidden="true"
    viewBox="0 0 400 16"
    preserveAspectRatio="none"
    class="pointer-events-none absolute -top-1.5 left-1.5 h-3 w-[calc(100%-0.75rem)] drop-shadow-[0_1px_2px_rgba(8,188,213,0.4)]"
  >
    <path
      fill="#f2f9ff"
      d="M0 16c10-1 14-7 26-8s18 5 30 3 20-8 36-7 22 7 36 6 18-6 32-6 20 6 34 5 22-7 38-6 20 6 34 5 20-5 34-5 22 6 36 5 18-4 30-3 12 6 18 11z"
    />
  </svg>
</template>
