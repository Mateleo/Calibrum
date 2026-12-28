import { and, asc, eq, gte } from "drizzle-orm"
import { lpUpdates } from "../../db/schema"

export default defineEventHandler(async () => {
  const [accounts, updates] = await Promise.all([
    db.query.accounts.findMany({
      columns: { id: true, profileIcon: true },
      with: { player: { columns: { name: true } } }
    }),
    db
      .select({ accountId: lpUpdates.accountId, date: lpUpdates.date, lastUpdateDiff: lpUpdates.lastUpdateDiff })
      .from(lpUpdates)
      .where(and(eq(lpUpdates.season, currentSeason()), gte(lpUpdates.date, daysAgo(1))))
      .orderBy(asc(lpUpdates.date))
  ])

  const gains = accounts.map(({ id, player, profileIcon }) => {
    const shortHisto = updates
      .filter((update) => update.accountId === id)
      .map(({ date, lastUpdateDiff }) => ({ date, lastUpdateDiff }))
    return {
      gains: shortHisto.reduce((sum, update) => sum + update.lastUpdateDiff, 0),
      player: player.name,
      profileIcon,
      shortHisto
    }
  })

  return {
    bestPlayer: gains.reduce((prev, current) => (prev.gains > current.gains ? prev : current)),
    worstPlayer: gains.reduce((prev, current) => (prev.gains < current.gains ? prev : current))
  }
})
