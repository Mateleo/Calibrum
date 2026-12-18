<script lang="ts" setup>
const path = useRoute()
  .path.replace(/^\/blog/, "")
  .replace(/\/$/, "")
const { data: page } = await useAsyncData(`article${path}`, () => queryCollection("content").path(path).first())
if (!page.value) throw createError({ statusCode: 404, statusMessage: "Article not found", fatal: true })

const { data: previous } = await useAsyncData(`before${path}`, async () => {
  const all = await queryCollection("content").select("path", "title", "date").all()
  const time = (date: string) => parseArticleDate(date).getTime()
  return (
    all.filter((a) => time(a.date) < time(page.value!.date)).toSorted((a, b) => time(b.date) - time(a.date))[0] ?? null
  )
})
const toc = computed(() => (page.value?.body.toc?.links ?? []).flatMap((link) => [link, ...(link.children ?? [])]))

useSeoMeta({
  title: page.value.title,
  ogTitle: page.value.title,
  description: page.value.description,
  ogDescription: page.value.description,
  ogType: "article",
  ogImage: `https://calibrum.4esport.fr/content/thumbnail/${page.value.thumbnail}`
})
</script>

<template>
  <div v-if="page" class="wrap grid gap-x-16 gap-y-8 pt-8 md:pt-12 lg:grid-cols-[220px_minmax(0,44rem)]">
    <header class="lg:col-start-2">
      <h1 class="text-[clamp(2rem,1.4rem+2.2vw,3.1rem)]">{{ page.title }}</h1>
      <p class="mt-4 text-muted">{{ formatArticleDate(page.date) }}, par {{ page.author }}</p>
    </header>
    <nav aria-label="Sommaire" class="sticky top-8 self-start text-[0.9375rem] max-lg:hidden">
      <NuxtLink
        v-for="link in toc"
        :key="link.id"
        :to="`#${link.id}`"
        class="block py-1.5 text-muted transition hover:text-foreground"
        :class="{ 'pl-4': link.depth > 2 }"
      >
        {{ link.text }}
      </NuxtLink>
    </nav>
    <article class="min-w-0">
      <ContentRenderer :value="page" class="prose" />
      <p v-if="previous" class="mt-12 text-lg">
        Article précédent : <NuxtLink :to="`/blog${previous.path}`" class="link">{{ previous.title }}</NuxtLink>
      </p>
    </article>
  </div>
</template>

<style>
@reference "~/assets/css/main.css";

.prose {
  @apply text-lg leading-[1.65];

  h2,
  h3 {
    @apply mt-10 mb-3 text-[1.625rem];
  }
  h3 {
    @apply text-xl;
  }
  p,
  ul,
  ol {
    @apply mt-4;
  }
  li {
    @apply mt-1.5 ml-5 list-disc marker:text-muted;
  }
  ol li {
    @apply list-decimal;
  }
  img {
    @apply my-7 w-full rounded-lg;
  }
  code {
    @apply rounded bg-card px-1.5 py-0.5 text-[0.9em] break-words;
  }
  p a {
    @apply link;
  }
}
</style>
