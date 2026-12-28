<script lang="ts" setup>
import { HoverCardContent, HoverCardPortal, HoverCardRoot, HoverCardTrigger } from "reka-ui"

const props = defineProps<{ name: string; isLive: boolean; mainAccountId: string; unranked: boolean }>()

const { data: badges } = await useLazyFetch(`/api/badges/${props.mainAccountId}`)
</script>

<template>
  <div>
    <NuxtLink
      :to="`/player/${name}`"
      :class="unranked ? 'pointer-events-none' : ''"
      class="group relative flex w-[100px] items-center gap-2 text-base font-semibold transition-colors ease-in-out md:w-[170px] md:text-lg"
    >
      <span>{{ name }}</span>
      <span class="relative flex h-2 w-2" v-if="isLive">
        <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
        <span class="relative inline-flex h-2 w-2 rounded-full bg-red-500"></span>
      </span>
    </NuxtLink>
    <div class="flex">
      <HoverCardRoot v-for="badge in badges" :key="badge.message" :open-delay="0" :close-delay="0">
        <HoverCardTrigger as-child>
          <button type="button" :aria-label="badge.message">
            {{ badge.icon.repeat(badge.count) }}
          </button>
        </HoverCardTrigger>
        <HoverCardPortal>
          <HoverCardContent
            :side-offset="4"
            class="z-50 w-64 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-hidden data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
          >
            {{ badge.icon.repeat(badge.count) }} {{ badge.message }}
          </HoverCardContent>
        </HoverCardPortal>
      </HoverCardRoot>
    </div>
  </div>
</template>
