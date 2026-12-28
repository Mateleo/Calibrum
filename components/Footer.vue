<template>
  <footer class="absolute bottom-0 w-full" v-once>
    <div class="flex justify-between px-6 pb-2 text-xs text-white/50">
      <p>Made by Turdyo & <a href="https://mateo-siam.com" target="_blank" class="underline">Mateleo</a></p>
      <div class="flex gap-6">
        <a href="https://www.discord.gg/4eSport" target="-blank" class="transition-all ease-in hover:text-white">
          <Icon name="ic:sharp-discord" size="1.6em" cursor="pointer"></Icon>
        </a>
        <a
          href="https://www.instagram.com/4esport_efrei/"
          target="-blank"
          class="transition-all ease-in hover:text-white"
        >
          <Icon name="mdi:instagram" size="1.6em" cursor="pointer"></Icon>
        </a>
        <a href="https://twitter.com/4esport_efrei" target="-blank" class="transition-all ease-in hover:text-white">
          <Icon name="mdi:twitter" size="1.6em" cursor="pointer"></Icon>
        </a>
        <a
          href="https://4esport.fr/"
          target="-blank"
          class="w-[22px] opacity-50 transition-all ease-in hover:opacity-100"
        >
          <NuxtImg sizes="32px" quality="90" format="webp" src="img/4es_logo.png" />
        </a>
      </div>
    </div>
  </footer>
</template>
