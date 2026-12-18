<script lang="ts" setup>
import type { NuxtError } from "#app"

const props = defineProps<{ error: NuxtError }>()
const route = useRoute()
const message = computed(() =>
  props.error.statusCode !== 404
    ? ["Le site ne répond pas", "Réessaie dans un instant."]
    : route.path.startsWith("/player/")
      ? ["Aucun joueur à cette adresse", "Vérifie le pseudo, ou cherche avec le nom d'un de ses comptes Riot."]
      : ["Cette page n'existe pas", "Le lien est peut-être ancien ou incomplet."]
)

useHead({ title: () => (props.error.statusCode === 404 ? "Page introuvable" : "Erreur") })
</script>

<template>
  <NuxtLayout>
    <StateBox class="wrap mt-12" heading="h1" :title="message[0]">
      {{ message[1] }}
      <template #action>
        <button class="btn" @click="clearError({ redirect: '/' })">Voir le ladder</button>
      </template>
    </StateBox>
  </NuxtLayout>
</template>
