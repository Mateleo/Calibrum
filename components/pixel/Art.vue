<!-- Draws a pixel-art grid: one character per pixel, "." is transparent. Runs merge into one rect. -->
<script setup lang="ts">
const props = defineProps<{ rows: string[]; palette: Record<string, string> }>()

const rects = computed(() =>
  props.rows.flatMap((row, y) =>
    [...row.matchAll(/([^.])\1*/g)].map((m) => ({ x: m.index, y, w: m[0].length, fill: props.palette[m[1]!] }))
  )
)
</script>

<template>
  <svg
    :viewBox="`0 0 ${rows[0]?.length ?? 0} ${rows.length}`"
    shape-rendering="crispEdges"
    aria-hidden="true"
    class="block size-full"
  >
    <rect v-for="(r, i) in rects" :key="i" :x="r.x" :y="r.y" :width="r.w" height="1" :fill="r.fill" />
  </svg>
</template>
