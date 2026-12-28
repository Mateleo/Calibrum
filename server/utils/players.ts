import { asc, desc, ilike } from "drizzle-orm"
import type { H3Event } from "h3"
import { accounts, players } from "../db/schema"

/** Every player with an account, along with their best one. */
export async function getPlayers() {
  const all = await db.query.players.findMany({
    with: { Account: { orderBy: desc(accounts.LPC), limit: 1 } },
    orderBy: asc(players.name)
  })
  return all.filter((player) => player.Account.length > 0)
}

/** The player named in the route, or an error. */
export async function getRoutePlayer(event: H3Event, statusCode = 404) {
  const name = getRouterParam(event, "player", { decode: true }) ?? ""
  const player = await db.query.players.findFirst({ where: ilike(players.name, name) })
  if (!player) throw createError({ statusCode, statusMessage: `player ${encodeURI(name)} not found` })
  return player
}

export async function getPlayerLiveGame(discordId: string) {
  for (const account of await getAccountsByPlayer(discordId)) {
    const liveGame = await fetchLiveGameInfo(account.id).catch(() => undefined)
    if (liveGame) return liveGame
  }
}
