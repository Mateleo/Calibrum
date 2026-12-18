<template>
  <div class="flex min-h-screen flex-col">
    <header class="relative z-20 wrap flex flex-wrap items-center gap-x-10 gap-y-1 py-3 md:flex-nowrap md:py-4.5">
      <NuxtLink to="/" class="mr-auto flex items-center gap-2.5 text-[1.375rem] font-semibold md:mr-0">
        <img src="/img/logo.png" alt="" width="38" height="38" />
        Calibrum
      </NuxtLink>
      <nav aria-label="Navigation" class="flex gap-6 font-medium">
        <NuxtLink
          v-for="[to, label] in [
            ['/', 'Ladder'],
            ['/blog', 'Blog']
          ]"
          :key="to"
          :to="to"
          class="relative py-2.5 text-muted transition after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-primary after:transition after:duration-250 hover:text-foreground aria-[current]:text-foreground aria-[current]:after:scale-x-100"
          :aria-current="(to === '/' ? $route.path === to : $route.path.startsWith(to)) ? 'page' : undefined"
        >
          {{ label }}
        </NuxtLink>
      </nav>
      <SearchBar class="w-full md:ml-auto md:w-[min(320px,34vw)]" />
    </header>

    <main class="flex-1 pb-20"><slot /></main>

    <footer class="border-t border-border py-6 text-[0.9375rem] text-muted">
      <div class="wrap flex flex-wrap gap-x-7 gap-y-1">
        <p class="mr-auto py-2">
          Calibrum, par Turdyo et <a href="https://mateo-siam.com" class="link">Mateleo</a> pour 4eSport. Pour
          apparaître dans le ladder, inscris-toi avec le bot 4eS Amidala sur
          <a href="https://discord.gg/YsA7Md2" class="link">le Discord</a>.
        </p>
        <a
          v-for="[href, label] in [
            ['https://www.instagram.com/4esport_efrei/', 'Instagram'],
            ['https://twitter.com/4esport_efrei', 'Twitter'],
            ['https://4esport.fr/', '4esport.fr']
          ]"
          :key="href"
          :href="href"
          class="py-2 transition hover:text-foreground hover:underline"
        >
          {{ label }}
        </a>
      </div>
    </footer>
  </div>
</template>
