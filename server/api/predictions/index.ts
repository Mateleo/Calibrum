import { desc, eq, gt } from "drizzle-orm"
import { accounts, lpUpdates, players } from "../../db/schema"

/** Expected LP change of every account that played in the last 7 days, best first. */
export default defineCachedEventHandler(
  async () => {
    const active = await db
      .selectDistinctOn([lpUpdates.accountId], {
        id: accounts.id,
        name: accounts.name,
        player: { name: players.name },
        LPC: lpUpdates.LPC
      })
      .from(lpUpdates)
      .innerJoin(accounts, eq(accounts.id, lpUpdates.accountId))
      .innerJoin(players, eq(players.discordId, accounts.playerDiscordId))
      .where(gt(lpUpdates.date, daysAgo(7)))
      .orderBy(lpUpdates.accountId, desc(lpUpdates.date))

    const predictions = []
    // one at a time: the prediction service does not answer in parallel
    for (const { id, name, player, LPC } of active) {
      const expected = (await predictLPC(id)).at(-1)
      if (expected !== undefined) predictions.push({ name, player, prediction: Math.floor(expected - LPC) })
    }
    return predictions.toSorted((a, b) => b.prediction - a.prediction)
  },
  { maxAge: 60 * 60 * 24 }
)
