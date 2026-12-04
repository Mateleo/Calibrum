<template>
  <div
    v-if="isWrappedSeason()"
    class="bg-linear-to-r from-cyan-400 via-sky-300 to-cyan-400 px-4 py-1 text-center text-sm font-bold text-[#0b1c26] md:text-base"
  >
    ❄ Calibrum Wrapped {{ WRAPPED_YEAR }} est disponible : cherche ton profil et ouvre l'onglet Wrapped ❄
  </div>
</template>
