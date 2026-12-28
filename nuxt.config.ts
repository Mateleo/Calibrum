import tailwindcss from "@tailwindcss/vite"

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ["@nuxt/fonts", "@nuxt/icon", "@nuxt/image", "@vueuse/nuxt", "@nuxtjs/seo", "@nuxt/content"],

  runtimeConfig: {
    RIOT_API_KEY: process.env.NUXT_RIOT_API_KEY,
    CURRENT_SEASON: "S16"
  },

  build: {
    // reka-ui doit partager l'instance de Vue du bundle serveur,
    // sinon le SSR plante avec "Cannot read properties of null (reading 'ce')"
    transpile: ["reka-ui"]
  },

  app: {
    pageTransition: { name: "page", mode: "out-in" }
  },
  css: ["~/assets/css/main.css"],

  nitro: {
    imports: {
      dirs: ["server/utils/**"]
    },
    experimental: {
      // fix #29 inject onig.wasm warning
      wasm: true,
      tasks: true
    },
    scheduledTasks: {
      "*/10 * * * *": ["accounts:refresh"]
    }
  },
  image: {
    domains: ["https://raw.communitydragon.org"]
  },
  sitemap: {
    urls: async () => {
      try {
        const response = await fetch("https://calibrum.4esport.fr/api/urls")
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        const urls = await response.json()
        return urls
      } catch (error) {
        console.error("Error fetching URLs:", error)
        return []
      }
    }
  },
  ogImage: { enabled: false },
  site: {
    url: "https://calibrum.4esport.fr",
    name: "Calibrum"
  },
  fonts: {
    defaults: {
      weights: [200, 300, 400, 500, 600, 700]
    }
  },
  content: {
    build: {
      markdown: {
        toc: {
          depth: 3,
          searchDepth: 3
        },
        highlight: {
          langs: ["sh", "js", "ts"],
          theme: "ayu-dark"
        }
      }
    },
    experimental: {
      nativeSqlite: true
    }
  },
  typescript: {
    tsConfig: {
      compilerOptions: { noUncheckedIndexedAccess: false },
      // @ts-expect-error TypeScript 7.1 option, not in the TSConfig type yet
      contentMappers: [
        { package: "@vue/content-mapper", include: ["../*.vue", "../{components,layouts,pages}/**/*.vue"] }
      ]
    }
  },
  vite: {
    plugins: [tailwindcss()]
  },
  hooks: {
    close: (nuxt) => {
      if (!nuxt.options._prepare) process.exit()
    }
  },

  compatibilityDate: "2026-12-01"
})
