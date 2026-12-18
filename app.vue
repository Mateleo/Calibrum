<script lang="ts" setup>
const description = "Le ladder SoloQ des joueurs de 4eSport : rangs, LP, champions et historique."

useHead({ titleTemplate: (title) => (title && title !== "Calibrum" ? `${title} | Calibrum` : "Calibrum") })
useSeoMeta({
  description,
  ogDescription: description,
  ogImage: "https://calibrum.4esport.fr/img/logo.png",
  ogType: "website",
  ogLocale: "fr_FR",
  twitterCard: "summary",
  themeColor: "#0d2730"
})
</script>

<template>
  <NuxtLoadingIndicator color="var(--color-primary)" :height="2" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
