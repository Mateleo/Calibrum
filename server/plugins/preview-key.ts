/**
 * Private preview: with NUXT_PREVIEW_KEY set, nothing is served (pages, API or files) until the visitor opens
 * a link ending in `?key=<key>`, which leaves a cookie. Without the variable this plugin does nothing.
 */
export default defineNitroPlugin(({ h3App }) => {
  const { PREVIEW_KEY } = useRuntimeConfig()
  if (!PREVIEW_KEY) return

  const gate = defineEventHandler((event) => {
    setResponseHeaders(event, { "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" })
    const url = getRequestURL(event)
    if (url.pathname === "/api/health") return undefined
    if (url.searchParams.get("key") === PREVIEW_KEY) {
      setCookie(event, "preview", PREVIEW_KEY, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 7_776_000 })
      url.searchParams.delete("key")
      return sendRedirect(event, url.pathname.replace(/^\/+/, "/") + url.search)
    }
    if (getCookie(event, "preview") === PREVIEW_KEY) return undefined
    setResponseStatus(event, 401)
    setResponseHeader(event, "Content-Type", "text/plain; charset=utf-8")
    return "Aperçu privé : ouvre le lien complet qu'on t'a envoyé."
  })
  // First in the stack: the static file handler would otherwise answer before any middleware.
  h3App.stack.unshift({ route: "/", handler: gate })
})
