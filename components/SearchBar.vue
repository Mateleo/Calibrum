<script lang="ts" setup>
const MAX_RESULTS = 5

const { data: players, execute } = useFetch("/api/search", { key: "players", immediate: false, default: () => [] })
const input = useTemplateRef("input")
const query = ref("")
const focused = ref(false)
const selected = ref(0)

const normalize = (text: string) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
const results = computed(() => {
  const search = normalize(query.value.trim())
  if (!search) return []
  return players.value
    .filter((player) => normalize([player.name, ...player.accounts].join(" ")).includes(search))
    .toSorted((a, b) => Number(normalize(b.name).startsWith(search)) - Number(normalize(a.name).startsWith(search)))
    .slice(0, MAX_RESULTS)
})
const open = computed(() => focused.value && query.value.trim() !== "" && players.value.length > 0)

watch(query, () => (selected.value = 0))

function onFocus() {
  focused.value = true
  if (!players.value.length) execute()
}

const move = (step: number) =>
  (selected.value = (selected.value + step + results.value.length) % (results.value.length || 1))

function close() {
  query.value = ""
  input.value?.blur()
}

async function submit() {
  const player = results.value[selected.value]
  if (!player) return
  close()
  await navigateTo(`/player/${encodeURIComponent(player.name)}`)
}
</script>

<template>
  <form class="relative" role="search" @submit.prevent="submit">
    <svg
      viewBox="0 0 24 24"
      class="pointer-events-none absolute top-3 left-3 w-5 text-muted"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
    <input
      ref="input"
      v-model="query"
      type="search"
      role="combobox"
      aria-controls="suggestions"
      :aria-expanded="open"
      :aria-activedescendant="open && results.length ? `suggestion-${selected}` : undefined"
      aria-autocomplete="list"
      aria-label="Chercher un joueur"
      placeholder="Chercher un joueur"
      autocomplete="off"
      class="h-11 w-full rounded-lg border border-border bg-card pr-3 pl-10 transition placeholder:text-muted hover:border-muted"
      @focus="onFocus"
      @blur="focused = false"
      @keydown.down.prevent="move(1)"
      @keydown.up.prevent="move(-1)"
      @keydown.esc.prevent="close"
    />
    <Transition name="swap">
      <div
        v-if="open"
        id="suggestions"
        role="listbox"
        aria-label="Joueurs"
        class="absolute inset-x-0 top-full z-30 mt-1.5 rounded-lg bg-secondary p-1.5 shadow-2xl shadow-black/40"
        @mousedown.prevent
      >
        <TransitionGroup name="rows">
          <NuxtLink
            v-for="(player, index) in results"
            :id="`suggestion-${index}`"
            :key="player.name"
            role="option"
            tabindex="-1"
            :aria-selected="index === selected"
            :to="`/player/${encodeURIComponent(player.name)}`"
            class="flex items-center gap-3 rounded-md p-2 aria-selected:bg-border"
            @mousemove="selected = index"
            @click="close"
          >
            <NuxtImg :src="player.profileIcon" width="76" height="76" format="webp" alt="" class="size-9 avatar" />
            <span class="min-w-0">
              <span class="block truncate">{{ player.name }}</span>
              <small class="block truncate text-sm text-muted">{{ player.accounts[0] }}</small>
            </span>
          </NuxtLink>
        </TransitionGroup>
        <p v-if="!results.length" class="p-2 text-muted">Aucun joueur « {{ query }} ». Essaie son pseudo Riot.</p>
      </div>
    </Transition>
  </form>
</template>
