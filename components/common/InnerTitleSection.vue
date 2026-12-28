<script setup lang="ts">
defineProps<{ title: string }>()
</script>

<template>
  <CommonSection color="#22262b5a" class="relative rounded-lg">
    <SnowCap />
    <h2 class="mb-2 text-xl font-semibold text-[#08bcd5]">{{ title }}</h2>
    <CommonSection class="rounded-lg">
      <slot></slot>
    </CommonSection>
  </CommonSection>
</template>
