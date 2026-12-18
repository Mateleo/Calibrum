<script lang="ts" setup>
import type { NuxtError } from "#app"

const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => props.error.statusCode === 404)
const onPlayer = useRoute().path.startsWith("/player/")

useHead({ title: () => (notFound.value ? "Page introuvable" : "Erreur") })
</script>

<template>
  <NuxtLayout>
    <StateBox
      class="wrap mt-12"
      heading="h1"
      :title="
        !notFound ? 'Le site ne répond pas' : onPlayer ? 'Aucun joueur à cette adresse' : 'Cette page n\'existe pas'
      "
    >
      <template v-if="!notFound">Réessaie dans un instant.</template>
      <template v-else-if="onPlayer">Vérifie le pseudo, ou cherche avec le nom d'un de ses comptes Riot.</template>
      <template v-else>Le lien est peut-être ancien ou incomplet.</template>
      <template #action>
        <button class="btn" @click="clearError({ redirect: '/' })">Voir le ladder</button>
      </template>
    </StateBox>
  </NuxtLayout>
</template>
