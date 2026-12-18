<script lang="ts" setup>
const description = "Le ladder SoloQ des joueurs de 4eSport : rangs, LP, champions et historique."

useHead({ titleTemplate: (title) => (title && title !== "Calibrum" ? `${title} | Calibrum` : "Calibrum") })
useSeoMeta({
  description,
  ogDescription: description,
  ogImage: { url: "https://calibrum.4esport.fr/img/logo.png", width: 128, height: 128 },
  ogType: "website",
  ogLocale: "fr_FR",
  themeColor: "#0d2730"
})
</script>

<template>
  <NuxtLoadingIndicator color="var(--color-primary)" :height="2" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
