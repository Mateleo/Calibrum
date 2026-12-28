import { asc, eq } from "drizzle-orm"
import { accounts, lpUpdates, players } from "../../db/schema"

export default defineEventHandler(async () => {
  const active = await db
    .selectDistinct({ name: players.name })
    .from(players)
    .innerJoin(accounts, eq(accounts.playerDiscordId, players.discordId))
    .innerJoin(lpUpdates, eq(lpUpdates.accountId, accounts.id))
    .where(eq(lpUpdates.season, currentSeason()))
    .orderBy(asc(players.name))
  return active.map((player) => `https://calibrum.4esport.fr/player/${encodeURI(player.name)}`)
})
