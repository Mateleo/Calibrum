import { and, desc, eq, ne } from "drizzle-orm"
import { lpUpdates } from "../../db/schema"

export default defineEventHandler(async () => {
  const updates = await db.query.lpUpdates.findMany({
    columns: { id: false, accountId: false },
    where: and(eq(lpUpdates.season, currentSeason()), ne(lpUpdates.lastUpdateDiff, 0)),
    orderBy: desc(lpUpdates.date),
    limit: 10,
    with: {
      account: {
        columns: { id: false, puuid: false, playerDiscordId: false, wins: false, losses: false },
        with: { player: { columns: { name: true } } }
      }
    }
  })
  return updates.map(({ account, ...update }) => ({ ...update, ...account }))
})
