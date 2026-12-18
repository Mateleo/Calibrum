// Typings missing from dependencies.
import type { Component } from "vue"

// #content/components: @nuxt/content generates it as untyped JavaScript (aliased in nuxt.config.ts).
export declare const globalComponents: string[]
export declare const localComponents: string[]
export declare const localComponentLoaders: Record<string, () => Promise<Component>>

// Vue 3.5 does not type the Popover API attributes yet.
declare module "vue" {
  interface HTMLAttributes {
    popover?: boolean | "auto" | "manual" | "hint"
  }
  interface ButtonHTMLAttributes {
    popovertarget?: string
  }
}
