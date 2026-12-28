import { and, desc, eq, gte } from "drizzle-orm"
import { lpUpdates } from "../../db/schema"

export default defineEventHandler(async (event) => {
  const ofAccount = and(
    eq(lpUpdates.accountId, getRouterParam(event, "accountId")!),
    eq(lpUpdates.season, currentSeason())
  )

  const [recentUpdates, gamesCount, challengerUpdates] = await Promise.all([
    db
      .select({ diff: lpUpdates.lastUpdateDiff })
      .from(lpUpdates)
      .where(and(ofAccount, isRealGame))
      .orderBy(desc(lpUpdates.date))
      .limit(20),
    db.$count(lpUpdates, and(ofAccount, isRealGame, gte(lpUpdates.date, daysAgo(1)))),
    db.$count(lpUpdates, and(ofAccount, eq(lpUpdates.tier, "CHALLENGER")))
  ])

  const badges: Array<{ icon: string; count: number; message: string }> = []
  const isWinning = recentUpdates[0]?.diff > 0
  const streakEnd = recentUpdates.findIndex(({ diff }) => diff > 0 !== isWinning)
  const streak = streakEnd === -1 ? recentUpdates.length : streakEnd

  if (streak >= 3) {
    badges.push({
      icon: isWinning ? "🔥" : "😰",
      count: Math.floor(streak / 3),
      message: `A ${isWinning ? "gagné" : "perdu"} ${streak} games d'affilées`
    })
  }
  if (gamesCount >= 6) {
    badges.push({
      icon: "🚿",
      count: Math.floor(gamesCount / 6),
      message: `A joué ${gamesCount} games dans les dernières 24 heures`
    })
  }
  if (challengerUpdates > 0) {
    badges.push({ icon: "⚜️", count: 1, message: `Est passé Challenger cette saison, rien que ça !` })
  }
  return badges
})
