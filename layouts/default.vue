<script setup lang="ts">
const { active: snow } = useSnow()
</script>

<template>
  <div>
    <ClientOnly><SnowFall v-if="snow" /></ClientOnly>
    <WrappedBanner />
    <LazyHeader />
    <main class="pb-[50px]">
      <slot />
    </main>
    <Footer />
  </div>
</template>

<style>
body {
  position: relative;
  min-height: 100vh;
}
</style>
