<script lang="ts" setup>
defineProps<{ date: string; title: string; description: string; author: string; tag: string }>()
</script>
<template>
  <div class="mb-8 border-b border-white/20">
    <div class="flex flex-col text-white/70 md:mt-12">
      <p class="text-sm">
        <span class="font-medium text-[#00eaff]"> {{ tag }}</span> |
        {{ $dayjs(date, "DD/MM/YYYY").format("D MMMM YYYY") }}
      </p>
      <h1 class="mt-2 text-6xl font-bold text-white">{{ title }}</h1>
      <h2 class="custom text-lg text-white/70">{{ description }}</h2>
      <div class="my-6 -ml-4 flex gap-2">
        <NuxtLink
          v-for="name in author.split(',').map((item: string) => item.trim())"
          :key="name"
          class="flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 transition-all ease-in hover:bg-white/10"
        >
          <div>
            <img :src="`/content/author/${name}.png`" :alt="`${name} avatar`" class="custom size-[38px] rounded-full" />
          </div>
          <div class="flex flex-col">
            <p class="custom leading-none font-semibold text-white">{{ name }}</p>
            <p class="custom text-xs text-white/50">@{{ name.toLocaleLowerCase() }}</p>
          </div>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
