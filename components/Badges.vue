<script lang="ts" setup>
defineProps<{ badges: { icon: string; count: number; message: string }[] }>()
const id = useId()
</script>

<template>
  <span v-if="badges.length" class="relative z-1 shrink-0">
    <button
      type="button"
      :popovertarget="id"
      :aria-label="badges.map((badge) => badge.message).join(', ')"
      class="-my-2 min-h-11 px-1 text-[0.9375rem] tracking-wider transition-transform hover:scale-115 active:scale-95"
      :style="{ anchorName: `--${id}` }"
    >
      {{ badges.map((badge) => badge.icon.repeat(Math.min(badge.count, 3))).join("") }}
    </button>
    <span :id="id" popover class="badge-popover" :style="{ positionAnchor: `--${id}` }">
      <span v-for="badge in badges" :key="badge.icon" class="block">{{ badge.icon }} {{ badge.message }}</span>
    </span>
  </span>
</template>

<style>
@reference "~/assets/css/main.css";

.badge-popover {
  @apply m-1.5 rounded-lg bg-foreground px-3 py-2 text-left text-[0.9375rem] whitespace-normal text-background shadow-xl shadow-black/40;
  position-area: top;
  position-try-fallbacks: flip-block, flip-inline;
  opacity: 0;
  transform: translateY(4px) scale(0.97);
  transition:
    opacity 180ms ease,
    transform 180ms var(--ease-out),
    display 180ms allow-discrete,
    overlay 180ms allow-discrete;

  &:popover-open {
    opacity: 1;
    transform: none;

    @starting-style {
      opacity: 0;
      transform: translateY(4px) scale(0.97);
    }
  }
}
</style>
