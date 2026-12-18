import type { Season } from "~~/generated/prisma/client"

const round = (value: number, decimals = 1) => Math.round(value * 10 ** decimals) / 10 ** decimals

const getCommunityChampionStats = defineCachedFunction(
  async (season: Season) => {
    const games = await prisma.lpUpdateS142.findMany({
      where: { season, championId: { not: null }, ...REAL_GAME_WHERE },
      select: { championId: true, lastUpdateDiff: true, accountId: true }
    })

    const byChampion = new Map<number, { games: number; wins: number; playerIds: Set<string> }>()
    for (const game of games) {
      if (game.championId === null) continue
      const entry = byChampion.get(game.championId) ?? { games: 0, wins: 0, playerIds: new Set<string>() }
      entry.games++
      entry.wins += Number(game.lastUpdateDiff > 0)
      entry.playerIds.add(game.accountId)
      byChampion.set(game.championId, entry)
    }

    return Object.fromEntries(
      [...byChampion].map(([id, c]) => [id, { games: c.games, wins: c.wins, playerIds: [...c.playerIds] }])
    )
  },
  { maxAge: 15 * 60, swr: false, name: "communityChampionStats", getKey: (season: Season) => season }
)

const createChampionEntry = (championName: string, lastPlayed: Date) => ({
  championName,
  games: 0,
  wins: 0,
  kills: 0,
  deaths: 0,
  assists: 0,
  netLp: 0,
  lastPlayed,
  form: [] as ("W" | "L")[]
})

export default defineEventHandler(async (event) => {
  const accountId = getRouterParam(event, "accountId")
  if (!accountId) throw createError({ statusCode: 400, statusMessage: "accountId is required" })

  const season = currentSeason()
  const recentCutoff = Date.now() - 14 * DAY_MS

  const [games, community] = await Promise.all([
    prisma.lpUpdateS142.findMany({
      where: { accountId, season, championId: { not: null }, ...REAL_GAME_WHERE },
      orderBy: { date: "desc" },
      select: {
        championId: true,
        championName: true,
        kill: true,
        death: true,
        assist: true,
        lastUpdateDiff: true,
        date: true
      }
    }),
    getCommunityChampionStats(season)
  ])

  const byChampion = new Map<number, ReturnType<typeof createChampionEntry>>()
  for (const game of games) {
    if (game.championId === null) continue
    const isWin = game.lastUpdateDiff > 0
    const entry = byChampion.get(game.championId) ?? createChampionEntry(game.championName ?? "Unknown", game.date)
    entry.games++
    entry.wins += Number(isWin)
    entry.kills += game.kill ?? 0
    entry.deaths += game.death ?? 0
    entry.assists += game.assist ?? 0
    entry.netLp += game.lastUpdateDiff
    if (entry.form.length < 5) entry.form.push(isWin ? "W" : "L")
    byChampion.set(game.championId, entry)
  }

  const champions = [...byChampion]
    .map(([championId, c]) => {
      const comm = community?.[championId]
      const restGames = comm ? comm.games - c.games : 0
      const restPlayers = comm ? comm.playerIds.length - Number(comm.playerIds.includes(accountId)) : 0

      return {
        championId,
        championName: c.championName,
        games: c.games,
        wins: c.wins,
        losses: c.games - c.wins,
        winrate: round((c.wins / c.games) * 100),
        avgKills: round(c.kills / c.games),
        avgDeaths: round(c.deaths / c.games),
        avgAssists: round(c.assists / c.games),
        kda: round((c.kills + c.assists) / Math.max(1, c.deaths), 2),
        netLp: c.netLp,
        avgLp: round(c.netLp / c.games),
        recent: c.lastPlayed.getTime() >= recentCutoff,
        form: c.form,
        community:
          comm && restGames > 0 && restPlayers > 0
            ? {
                games: restGames,
                winrate: round((Math.max(0, comm.wins - c.wins) / restGames) * 100),
                players: restPlayers
              }
            : null
      }
    })
    .toSorted((a, b) => b.games - a.games || b.netLp - a.netLp)

  const totals = [...byChampion.values()].reduce(
    (acc, c) => ({
      games: acc.games + c.games,
      wins: acc.wins + c.wins,
      kills: acc.kills + c.kills,
      deaths: acc.deaths + c.deaths,
      assists: acc.assists + c.assists
    }),
    { games: 0, wins: 0, kills: 0, deaths: 0, assists: 0 }
  )
  const effectivePoolSize =
    totals.games > 0 ? 1 / champions.reduce((sum, c) => sum + (c.games / totals.games) ** 2, 0) : 0

  return {
    totalGames: totals.games,
    wins: totals.wins,
    losses: totals.games - totals.wins,
    winrate: totals.games > 0 ? round((totals.wins / totals.games) * 100) : 0,
    kda: totals.games > 0 ? round((totals.kills + totals.assists) / Math.max(1, totals.deaths), 2) : 0,
    poolSize: champions.length,
    effectivePoolSize: round(effectivePoolSize),
    champions
  }
})
