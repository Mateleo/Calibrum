import { and, desc, eq, isNotNull } from "drizzle-orm"
import { lpUpdates, type Season } from "../db/schema"

// Uniquement les vraies parties dont les données champion sont présentes
const championGames = (season: Season) => and(eq(lpUpdates.season, season), isNotNull(lpUpdates.championId), isRealGame)

export interface ChampionStat {
  championId: number
  championName: string
  games: number
  wins: number
  losses: number
  winrate: number
  avgKills: number
  avgDeaths: number
  avgAssists: number
  kda: number
  netLp: number
  avgLp: number
  lastPlayed: Date
  /** Résultats des dernières parties sur ce champion, de la plus récente à la plus ancienne (max 5) */
  form: ("W" | "L")[]
  /** Stats du reste de Calibrum sur ce champion (les parties du compte sont exclues) */
  community: { games: number; winrate: number; players: number } | null
}

interface CommunityChampionStat {
  games: number
  wins: number
  playerIds: string[]
}

function round(value: number, decimals = 1) {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

export async function getChampionStatsByAccount(accountId: string, season: Season): Promise<ChampionStat[]> {
  const games = await db
    .select()
    .from(lpUpdates)
    .where(and(eq(lpUpdates.accountId, accountId), championGames(season)))
    .orderBy(desc(lpUpdates.date))

  // les parties sont triées par date décroissante, la première de chaque champion est donc la plus récente
  return [...Map.groupBy(games, (game) => game.championId!)]
    .map(([championId, played]) => {
      const sum = (value: (game: (typeof games)[number]) => number | null) =>
        played.reduce((total, game) => total + (value(game) ?? 0), 0)
      const average = (total: number) => round(total / played.length)
      const wins = sum((game) => Number(game.lastUpdateDiff > 0))
      const kills = sum((game) => game.kill)
      const deaths = sum((game) => game.death)
      const assists = sum((game) => game.assist)
      const netLp = sum((game) => game.lastUpdateDiff)

      return {
        championId,
        championName: played[0].championName ?? "Unknown",
        games: played.length,
        wins,
        losses: played.length - wins,
        winrate: average(wins * 100),
        avgKills: average(kills),
        avgDeaths: average(deaths),
        avgAssists: average(assists),
        kda: round((kills + assists) / Math.max(1, deaths), 2),
        netLp,
        avgLp: average(netLp),
        lastPlayed: played[0].date,
        form: played.slice(0, 5).map((game) => (game.lastUpdateDiff > 0 ? "W" : "L")),
        community: null
      }
    })
    .toSorted((a, b) => b.games - a.games || b.netLp - a.netLp)
}

export const getCommunityChampionStats = defineCachedFunction(
  async (season: Season): Promise<Record<number, CommunityChampionStat>> => {
    const games = await db
      .select({ championId: lpUpdates.championId, diff: lpUpdates.lastUpdateDiff, accountId: lpUpdates.accountId })
      .from(lpUpdates)
      .where(championGames(season))

    return Object.fromEntries(
      [...Map.groupBy(games, (game) => game.championId!)].map(([championId, played]) => [
        championId,
        {
          games: played.length,
          wins: played.filter((game) => game.diff > 0).length,
          playerIds: [...new Set(played.map((game) => game.accountId))]
        }
      ])
    )
  },
  { maxAge: 15 * 60, swr: false, name: "communityChampionStats", getKey: (season: Season) => season }
)

/**
 * Fusionne les stats communautaires dans les stats champion d'un compte,
 * en excluant les parties du compte lui-même pour que la comparaison soit
 * vraiment « vous contre le reste de Calibrum ».
 */
export function withCommunityComparison(
  champions: ChampionStat[],
  community: Record<number, CommunityChampionStat>,
  accountId: string
): ChampionStat[] {
  return champions.map((champion) => {
    const communityStat = community[champion.championId]
    if (!communityStat) return champion

    const restGames = communityStat.games - champion.games
    const restWins = communityStat.wins - champion.wins
    const restPlayers = communityStat.playerIds.filter((id) => id !== accountId).length

    if (restGames <= 0 || restPlayers <= 0) return champion

    return {
      ...champion,
      community: {
        games: restGames,
        winrate: round((Math.max(0, restWins) / restGames) * 100),
        players: restPlayers
      }
    }
  })
}
