import { desc, eq } from "drizzle-orm"
import { accounts, lpUpdates } from "../../../db/schema"

export default defineEventHandler(async (event) => {
  const { discordId, ...player } = await getRoutePlayer(event)
  const [liveGame, playerAccounts] = await Promise.all([
    getPlayerLiveGame(discordId),
    db.query.accounts.findMany({
      columns: { playerDiscordId: false },
      where: eq(accounts.playerDiscordId, discordId),
      orderBy: desc(accounts.LPC),
      with: {
        lpUpdates: {
          columns: { id: false, accountId: false },
          where: eq(lpUpdates.season, currentSeason()),
          orderBy: desc(lpUpdates.date)
        }
      }
    })
  ])
  return { ...player, isLive: Boolean(liveGame), accounts: playerAccounts }
})
