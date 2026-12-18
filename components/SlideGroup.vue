<script lang="ts" setup>
/** Row of choices whose highlight slides to the active one: marks `[data-active=true]`. */
const props = defineProps<{ active: unknown; line?: boolean }>()
const root = useTemplateRef("root")
const { width } = useElementSize(root)
const ink = ref<Record<string, string>>()

watch(
  [() => props.active, width],
  () => {
    const item = root.value?.querySelector<HTMLElement>("[data-active=true]")
    if (!item) return
    ink.value = {
      transform: `translate(${item.offsetLeft}px, ${item.offsetTop}px)`,
      width: `${item.offsetWidth}px`,
      height: `${item.offsetHeight}px`
    }
  },
  { flush: "post" }
)
</script>

<template>
  <div ref="root" class="relative isolate">
    <div
      v-if="ink"
      aria-hidden="true"
      class="absolute top-0 left-0 -z-1 transition-transform duration-250 ease-out"
      :class="line ? 'border-b-3 border-primary' : 'rounded-lg bg-secondary'"
      :style="ink"
    />
    <slot />
  </div>
</template>
