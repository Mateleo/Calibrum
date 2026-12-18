const loadPredictions = defineCachedFunction(
  async () => {
    const season = currentSeason()
    const accounts = await prisma.account.findMany({
      where: {
        LpUpdate: {
          some: { season, date: { gte: new Date(Date.now() - 7 * DAY_MS) }, ...REAL_GAME_WHERE }
        }
      },
      select: {
        id: true,
        name: true,
        player: { select: { name: true } },
        LpUpdate: { where: { season }, orderBy: { date: "desc" }, take: 1, select: { LPC: true } }
      }
    })

    let anySuccess = false
    const results: { name: string; player: string; value: number }[] = []

    for (const account of accounts) {
      const prediction = await fetchLpcPrediction(account.id)
      if (prediction === null) continue
      anySuccess = true
      const predictedLpc = prediction.at(-1)
      if (predictedLpc !== undefined) {
        results.push({
          name: account.name,
          player: account.player.name,
          value: Math.floor(predictedLpc - (account.LpUpdate[0]?.LPC ?? 0))
        })
      }
    }

    if (accounts.length > 0 && !anySuccess) return null
    return results.toSorted((a, b) => b.value - a.value)
  },
  {
    name: "predictions",
    maxAge: 60 * 60 * 24,
    swr: false,
    validate: (entry) => entry.value !== null && entry.value !== undefined
  }
)

export default defineEventHandler(async () => (await loadPredictions()) ?? [])
