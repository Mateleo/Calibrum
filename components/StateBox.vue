<script lang="ts" setup>
withDefaults(defineProps<{ title: string; heading?: string }>(), { heading: "h3" })
</script>

<template>
  <div>
    <div class="max-w-2xl rounded-lg bg-card p-6">
      <component :is="heading" class="text-[1.375rem]">{{ title }}</component>
      <p class="mt-2 text-muted"><slot /></p>
      <div v-if="$slots.action" class="mt-4.5"><slot name="action" /></div>
    </div>
  </div>
</template>
