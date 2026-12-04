<!-- A little pixel snowman that bobs and waves now and then. -->
<script setup lang="ts">
const palette = {
  K: "#475569",
  R: "#ef4444",
  W: "#f1f5f9",
  S: "#b6c6d6",
  B: "#111827",
  O: "#f97316",
  C: "#08bcd5",
  A: "#92400e"
}
const body = [
  "......KKKK......",
  "......KKKK......",
  "......RRRR......",
  ".....KKKKKK.....",
  "......WWWW......",
  ".....WBWWBW.....",
  ".....WWWOOO.....",
  ".....SWWWWS.....",
  ".....CCCCCC.....",
  "....WWWWWWCW....",
  "...WWWWBWWWCW..A",
  "...WWWWWWWWWWAA.",
  "...SWWWBWWWWS...",
  "..WWWWWWWWWWWW..",
  "..WWWWWBWWWWWW..",
  "..SWWWWWWWWWWS..",
  "...SSWWWWWWSS...",
  ".....SSSSSS....."
]
const armDown = [
  ...Array(11).fill("................"),
  "..A.............",
  ".A..............",
  "A...............",
  ...Array(4).fill("................")
]
const armUp = [
  ...Array(8).fill("................"),
  "A...............",
  ".A..............",
  "..AA............",
  ...Array(7).fill("................")
]
</script>

<template>
  <div class="pixel-bob relative aspect-[16/18]">
    <PixelArt :rows="body" :palette="palette" />
    <PixelArt :rows="armDown" :palette="palette" class="arm-down absolute! inset-0" />
    <PixelArt :rows="armUp" :palette="palette" class="arm-up absolute! inset-0" />
  </div>
</template>

<style scoped>
.arm-up {
  visibility: hidden;
}
@media (prefers-reduced-motion: no-preference) {
  .pixel-bob {
    animation: bob 1.6s steps(1) infinite;
  }
  .arm-up {
    animation: wave 4s steps(1) infinite;
  }
  .arm-down {
    animation: rest 4s steps(1) infinite;
  }
}
@keyframes bob {
  50% {
    transform: translateY(-6%);
  }
}
/* waves three times, then rests */
@keyframes wave {
  0%,
  20%,
  40% {
    visibility: visible;
  }
  10%,
  30%,
  50%,
  100% {
    visibility: hidden;
  }
}
@keyframes rest {
  0%,
  20%,
  40% {
    visibility: hidden;
  }
  10%,
  30%,
  50%,
  100% {
    visibility: visible;
  }
}
</style>
