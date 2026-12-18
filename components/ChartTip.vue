<script lang="ts" setup>
/** Tooltip above a point, placed inside a positioned parent of the given width. */
const props = defineProps<{ x: number; y: number; parentWidth: number }>()
const tip = useTemplateRef("tip")
const { width } = useElementSize(tip, undefined, { box: "border-box" })
const left = computed(() => Math.max(0, Math.min(props.parentWidth - width.value, props.x - width.value / 2)))
</script>

<template>
  <div
    ref="tip"
    class="pointer-events-none absolute top-0 left-0 z-20 rounded-md bg-foreground px-2.5 py-1.5 text-[0.9375rem] leading-snug whitespace-nowrap text-background shadow-xl shadow-black/40"
    :style="{ transform: `translate(${left}px, calc(${y - 10}px - 100%))` }"
  >
    <slot />
  </div>
</template>
