<!-- A pixel cat with a beanie that blinks, wags its tail and meows when you poke it. -->
<script setup lang="ts">
const palette = {
  O: "#f59e0b",
  D: "#b45309",
  W: "#fef3c7",
  G: "#111827",
  P: "#f472b6",
  C: "#08bcd5",
  H: "#f1f5f9"
}
const body = [
  "....H.........",
  "...CCC........",
  "..CCCCC.......",
  ".OCCCCCO......",
  ".OOOOOOO......",
  ".ODOOODO......",
  ".OOWPWOO......",
  "..OWWWO.......",
  "..ODOOO.......",
  ".OOOOOOO......",
  ".ODOOODO......",
  ".OOOOOOO......",
  ".OWOOOWO......",
  ".OOOOOOO......"
]
const blank = ".............."
const eyes = [...Array(5).fill(blank), ".OGOOOGO......", ...Array(8).fill(blank)]
const tailUp = [
  ...Array(9).fill(blank),
  "..........O...",
  ".........O....",
  "........O.....",
  "........O.....",
  "........O....."
]
const tailDown = [...Array(11).fill(blank), "...........OO.", ".........OO...", "........O....."]

const meow = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
const poke = () => {
  meow.value = true
  clearTimeout(timer)
  timer = setTimeout(() => (meow.value = false), 1200)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <button type="button" class="group relative aspect-square cursor-pointer" aria-label="Miaou" @click="poke">
    <span
      class="absolute -top-5 left-1/2 -translate-x-1/2 rounded bg-white px-1.5 text-[10px] font-bold text-[#22262b] transition-opacity"
      :class="meow ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'"
    >
      {{ meow ? "MIAOU !" : "miaou" }}
    </span>
    <span class="relative block size-full" :class="{ 'cat-hop': meow }">
      <PixelArt :rows="body" :palette="palette" />
      <PixelArt :rows="eyes" :palette="palette" class="cat-eyes absolute! inset-0" />
      <PixelArt :rows="tailUp" :palette="palette" class="tail-a absolute! inset-0" />
      <PixelArt :rows="tailDown" :palette="palette" class="tail-b absolute! inset-0" />
    </span>
  </button>
</template>

<style scoped>
.tail-b {
  visibility: hidden;
}
@media (prefers-reduced-motion: no-preference) {
  .cat-eyes {
    animation: blink 3.5s steps(1) infinite;
  }
  .tail-a {
    animation: flip 1.2s steps(1) infinite;
  }
  .tail-b {
    animation: flip 1.2s steps(1) infinite -0.6s;
  }
  .cat-hop {
    animation: hop 0.4s steps(2) 2;
  }
}
@keyframes blink {
  94% {
    visibility: hidden;
  }
}
@keyframes flip {
  0% {
    visibility: visible;
  }
  50% {
    visibility: hidden;
  }
}
@keyframes hop {
  50% {
    transform: translateY(-15%);
  }
}
</style>
