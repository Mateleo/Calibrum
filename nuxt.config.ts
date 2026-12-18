import tailwindcss from "@tailwindcss/vite"

export default defineNuxtConfig({
  modules: ["@nuxt/fonts", "@nuxt/image", "@vueuse/nuxt", "@nuxtjs/seo", "@nuxt/content"],

  // Filled at runtime from NUXT_RIOT_API_KEY, NUXT_CUTOFF_FALLBACK and NUXT_PREVIEW_KEY.
  runtimeConfig: {
    RIOT_API_KEY: "",
    CURRENT_SEASON: "S16",
    /** "challenger,grandmaster" LP, shown when there is no Riot key to fetch them. */
    CUTOFF_FALLBACK: "",
    /** When set, the whole site is refused without this key (see server/plugins/preview-key.ts). */
    PREVIEW_KEY: ""
  },

  app: {
    pageTransition: { name: "swap", mode: "out-in" }
  },
  router: { options: { scrollBehaviorType: "smooth" } },
  css: ["~/assets/css/main.css"],

  nitro: {
    // wasm: @nuxt/content highlighting; tasks: accounts:refresh
    experimental: { wasm: true, tasks: true },
    scheduledTasks: { "*/10 * * * *": ["accounts:refresh"] }
  },

  image: {
    domains: ["https://raw.communitydragon.org", "https://cdn.communitydragon.org"],
    // Twice the largest size each is shown at, for sharp screens.
    presets: {
      avatar: { modifiers: { format: "webp", width: 76, height: 76 } },
      icon: { modifiers: { format: "webp", width: 112, height: 112 } },
      splash: { modifiers: { format: "webp", width: 1280 } }
    }
  },
  fonts: { families: [{ name: "Instrument Sans", weights: ["400 700"], styles: ["normal"] }] },

  site: { url: "https://calibrum.4esport.fr", name: "Calibrum", defaultLocale: "fr" },
  sitemap: { sources: ["/api/urls"] },
  ogImage: { enabled: false },
  // Social cards come from the og: tags; the automatic twitter:card asks for a large image the site does not have.
  seo: { automaticTwitterTags: false },

  content: {
    build: { markdown: { toc: { depth: 3, searchDepth: 3 } } },
    experimental: { nativeSqlite: true }
  },

  typescript: {
    tsConfig: {
      compilerOptions: { noUncheckedIndexedAccess: false },
      // @ts-expect-error TypeScript 7.1 option, unknown to the bundled TSConfig type
      contentMappers: [{ package: "@vue/content-mapper" }]
    }
  },
  vite: { plugins: [tailwindcss()] },
  hooks: {
    // @nuxt/content generates #content/components as untyped JavaScript: type-check against a declaration instead.
    "prepare:types": ({ tsConfig }) => {
      tsConfig.compilerOptions!.paths!["#content/components"] = ["../types/vendor.d.ts"]
    }
  },

  compatibilityDate: "2026-12-01"
})
