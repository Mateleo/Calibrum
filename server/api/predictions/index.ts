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

    // One call at a time: the prediction service answers one request at a time and slows down under parallel calls.
    const predictions: (number[] | null)[] = []
    for (const account of accounts) predictions.push(await fetchLpcPrediction(account.id))
    if (accounts.length > 0 && predictions.every((prediction) => prediction === null)) return null
    return accounts
      .flatMap((account, index) => {
        const predictedLpc = predictions[index]?.at(-1)
        if (predictedLpc === undefined) return []
        const value = Math.floor(predictedLpc - (account.LpUpdate[0]?.LPC ?? 0))
        return [{ name: account.name, player: account.player.name, value }]
      })
      .toSorted((a, b) => b.value - a.value)
  },
  {
    name: "predictions",
    maxAge: 60 * 60 * 24,
    // A refresh takes half a minute: serve yesterday's predictions while it runs.
    swr: true,
    validate: (entry) => entry.value !== null && entry.value !== undefined
  }
)

export default defineEventHandler(async () => (await loadPredictions()) ?? [])
