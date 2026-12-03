import type { Season } from "@prisma/client"

export default defineEventHandler(async (event) => {
  const accountId = getRouterParam(event, "accountId")
  if (!accountId) throw createError({ statusCode: 400, statusMessage: "accountId missing" })

  const lpUpdates = await prisma.lpUpdateS142.findMany({
    where: {
      season: useRuntimeConfig().CURRENT_SEASON as Season,
      accountId,
      isDodge: false,
      NOT: { lastUpdateDiff: 0 }
    },
    select: { date: true, LPC: true },
    orderBy: { date: "asc" }
  })

  const response = await $fetch<{ data?: number[] }>("https://calibrumai.4esport.fr/predict", {
    method: "POST",
    body: { data: lpUpdates }
  }).catch((error) => {
    console.error("[AI/LPC]", error?.data ?? error)
    return undefined
  })
  return response?.data ?? []
})
