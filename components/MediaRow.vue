<script lang="ts" setup>
/** Icon, two lines and a value on the right: games, champions and players of the day. */
defineProps<{
  image?: string
  alt?: string
  title: string
  detail?: string
  value?: string
  tone?: number
  to?: string
  size?: "lg"
}>()
</script>

<template>
  <div class="group relative flex items-center gap-3 py-1.5">
    <NuxtImg
      :src="image"
      :alt="alt ?? ''"
      :title="alt"
      width="112"
      height="112"
      format="webp"
      loading="lazy"
      class="avatar transition-transform group-has-[a:hover]:scale-105"
      :class="size ? 'size-14' : 'size-10.5'"
    />
    <div class="min-w-0 flex-1">
      <NuxtLink
        v-if="to"
        :to="`/player/${encodeURIComponent(to)}`"
        class="font-semibold after:absolute after:inset-0 hover:underline"
      >
        {{ title }}
      </NuxtLink>
      <b v-else class="font-semibold">{{ title }}</b>
      <small class="block text-[0.9375rem] text-muted">{{ detail }}</small>
    </div>
    <span
      class="font-semibold whitespace-nowrap"
      :class="[size && 'text-[1.375rem]', tone !== undefined && signClass(tone)]"
    >
      {{ value }}
    </span>
  </div>
</template>
