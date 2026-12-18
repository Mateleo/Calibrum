// Read by Vite+ (`vp lint`, `vp fmt`, `vp check`) only: Nuxt builds from nuxt.config.ts.
import { defineConfig } from "vite-plus"

const ignorePatterns = [".nuxt", ".output", "dist", "node_modules", ".agents", ".claude", ".taste-skill", ".redesign"]

export default defineConfig({
  lint: {
    plugins: ["typescript", "unicorn", "oxc", "vue", "import"],
    categories: { correctness: "error", suspicious: "warn" },
    rules: {
      "no-unused-vars": ["error", { ignoreRestSiblings: true, caughtErrors: "none", argsIgnorePattern: "^_" }]
    },
    env: { builtin: true, browser: true },
    ignorePatterns,
    options: { typeAware: true }
  },
  fmt: {
    semi: false,
    printWidth: 120,
    trailingComma: "none",
    sortPackageJson: false,
    sortTailwindcss: { stylesheet: "./assets/css/main.css", functions: ["cn", "cva"] },
    ignorePatterns: [...ignorePatterns, "pnpm-lock.yaml", "public", "data"]
  }
})
