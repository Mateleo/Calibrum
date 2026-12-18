<script lang="ts" setup>
const { data: articles } = await useAsyncData("articles", async () => {
  const all = await queryCollection("content").all()
  return all
    .map(({ path, title, description, date, author, thumbnail, body }) => {
      // The article's own first picture says more than the shared thumbnail.
      const image = JSON.stringify(body).match(/\/content\/img\/[^"\\]+/)?.[0] ?? `/content/thumbnail/${thumbnail}`
      return { path, title, description, date, author, image }
    })
    .toSorted((a, b) => parseArticleDate(b.date).getTime() - parseArticleDate(a.date).getTime())
})

useSeoMeta({ title: "Blog", description: "Les nouveautés de Calibrum, racontées par ceux qui le développent." })
</script>

<template>
  <div v-if="articles?.length" class="wrap pt-8 md:pt-12">
    <h1 class="text-[clamp(2rem,1.4rem+2vw,3rem)]">Le blog de Calibrum</h1>
    <NuxtLink
      :to="`/blog${articles[0].path}`"
      class="group my-9 grid items-center gap-6 md:mb-16 md:grid-cols-[1.25fr_1fr] md:gap-14"
    >
      <div class="overflow-hidden rounded-lg">
        <NuxtImg
          :src="articles[0].image"
          width="1280"
          format="webp"
          alt=""
          class="w-full transition-transform duration-400 ease-out group-hover:scale-102"
        />
      </div>
      <div>
        <p class="text-muted">{{ formatArticleDate(articles[0].date) }}, par {{ articles[0].author }}</p>
        <h2 class="title mt-2 text-[clamp(1.6rem,1.1rem+1.6vw,2.4rem)]">{{ articles[0].title }}</h2>
        <p class="mt-3.5">{{ articles[0].description }}</p>
      </div>
    </NuxtLink>
    <NuxtLink
      v-for="article in articles.slice(1)"
      :key="article.path"
      :to="`/blog${article.path}`"
      class="group grid items-baseline gap-x-8 gap-y-1.5 border-t border-border py-6 md:grid-cols-[11rem_1fr_auto]"
    >
      <span class="text-muted">{{ formatArticleDate(article.date) }}</span>
      <div>
        <h2 class="title text-2xl">{{ article.title }}</h2>
        <p class="mt-1.5 max-w-[62ch] text-muted">{{ article.description }}</p>
      </div>
      <span class="text-muted">{{ article.author }}</span>
    </NuxtLink>
  </div>
</template>

<style scoped>
@reference "~/assets/css/main.css";

.title {
  @apply decoration-2 underline-offset-5 group-hover:underline;
}
</style>
