import { eq, inArray } from "drizzle-orm"
import { accounts, lpUpdates, players, type Season } from "../../../db/schema"

/** Each wrapped covers the ranked season(s) of that year, not the calendar year. */
const WRAPPED_SEASONS: Record<number, Season[]> = { 2024: ["S142", "S143"], 2025: ["S15"], 2026: ["S16"] }

const loadWrapped = defineCachedFunction(
  async (year: number) => {
    const rows = await db
      .select({ player: players, update: lpUpdates })
      .from(lpUpdates)
      .innerJoin(accounts, eq(accounts.id, lpUpdates.accountId))
      .innerJoin(players, eq(players.discordId, accounts.playerDiscordId))
      .where(inArray(lpUpdates.season, WRAPPED_SEASONS[year]))
    const wrapped = computeWrapped(
      [...Map.groupBy(rows, ({ player }) => player.discordId).values()].map((games) => ({
        ...games[0].player,
        updates: games.map(({ update }) => update)
      })),
      year
    )
    return Object.fromEntries([...wrapped].map(([name, recap]) => [name.toLowerCase(), recap]))
  },
  { name: "wrapped-v3", maxAge: 60 * 60 * 6, swr: true, getKey: (year: number) => String(year) }
)

export default defineEventHandler(async (event) => {
  const player = decodeURIComponent(getRouterParam(event, "player") ?? "")
  const year = Number(getQuery(event).year ?? WRAPPED_YEAR)
  if (!Number.isInteger(year) || year > WRAPPED_YEAR || !WRAPPED_SEASONS[year]) {
    throw createError({ statusCode: 400, statusMessage: "Invalid year" })
  }

  const all = await loadWrapped(year)
  const wrapped = Object.hasOwn(all, player.toLowerCase()) ? all[player.toLowerCase()] : undefined
  if (!wrapped) throw createError({ statusCode: 404, statusMessage: `No ${year} wrapped for ${player}` })
  return wrapped
})
