import type { Rank, Tier } from "~~/generated/prisma/client"

interface RiotMatch {
  metadata: { matchId: string }
  info: {
    participants: {
      puuid: string
      championName: string
      championId: number
      kills: number
      assists: number
      deaths: number
    }[]
  }
}

const LOWER_TIERS: Tier[] = ["IRON", "BRONZE", "SILVER", "GOLD", "PLATINUM", "EMERALD", "DIAMOND"]
const RANK_LPC: Record<Rank, number> = { IV: 0, III: 100, II: 200, I: 300 }

const getProfileIconUrl = (id: number) =>
  id === 4089
    ? "https://calibrum.4esport.fr/img/00018-76184365.png"
    : `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/profile-icons/${id}.jpg`

function getLPC(tier: Tier, rank: Rank, LP: number) {
  const index = LOWER_TIERS.indexOf(tier)
  return index === -1 ? 2800 + LP : index * 400 + RANK_LPC[rank] + LP
}

const isDodge = (LPC: number, diff: number) => (diff === -5 || diff === -15) && LPC % 100 !== 0

export async function registerAccount(gameName: string, tagLine: string, discordId: string) {
  const accountPuuid = await riot<{ puuid: string; gameName: string; tagLine: string }>(
    `${RIOT_EUROPE}/riot/account/v1/accounts/by-riot-id/${gameName}/${tagLine}`
  )
  const accountData = await fetchAccountByPuuid(accountPuuid.puuid)

  return prisma.account.create({
    data: {
      id: accountData.puuid,
      puuid: accountData.puuid,
      name: `${accountPuuid.gameName}#${accountPuuid.tagLine}`,
      profileIcon: getProfileIconUrl(accountData.profileIconId),
      sumonerLvl: accountData.summonerLevel,
      player: { connect: { discordId } }
    }
  })
}

export async function fetchAccountData(accountId: string) {
  const account = await prisma.account.findUnique({ where: { id: accountId } })
  if (!account) return undefined

  const entries = await riot<
    { queueType: string; tier: Tier; rank: Rank; leaguePoints: number; wins: number; losses: number }[]
  >(`${RIOT_EUW}/lol/league/v4/entries/by-puuid/${account.puuid}`)
  const rankedInfo = entries.find((league) => league.queueType === "RANKED_SOLO_5x5")

  if (!rankedInfo) {
    return prisma.account.update({
      where: { id: accountId },
      data: { wins: 0, losses: 0, tier: null, rank: null, LP: 0, LPC: 0 }
    })
  }

  const { wins, losses, tier, rank, leaguePoints: LP } = rankedInfo
  const oldLPC = account.LPC ?? 0
  const newLPC = getLPC(tier, rank, LP)
  const diff = oldLPC !== 0 ? newLPC - oldLPC : 0

  if (newLPC !== 0 && oldLPC !== newLPC) {
    const matches = await riot<string[]>(`${RIOT_EUROPE}/lol/match/v5/matches/by-puuid/${account.puuid}/ids`)
    const [matchResponse, latestUpdate] = await Promise.all([
      riot<RiotMatch>(`${RIOT_EUROPE}/lol/match/v5/matches/${matches[0]}`),
      prisma.lpUpdateS142.findFirst({ where: { accountId }, orderBy: { date: "desc" }, select: { matchId: true } })
    ])
    if (latestUpdate?.matchId === matchResponse.metadata.matchId) return undefined

    const participant = matchResponse.info.participants.find((p) => p.puuid === account.puuid)
    await prisma.lpUpdateS142.create({
      data: {
        LPC: newLPC,
        date: new Date().toISOString(),
        LP,
        rank,
        tier,
        lastUpdateDiff: Math.abs(diff) < 100 ? diff : 0, // prevent new seasons reset
        isDodge: isDodge(newLPC, diff),
        matchId: matchResponse.metadata.matchId,
        championName: participant?.championName,
        championId: participant?.championId,
        kill: participant?.kills,
        assist: participant?.assists,
        death: participant?.deaths,
        accountId
      }
    })
  }

  const riotAccount = await fetchAccountByPuuid(account.puuid)
  return prisma.account.update({
    where: { id: accountId },
    data: {
      name: riotAccount.name,
      profileIcon: getProfileIconUrl(riotAccount.profileIconId),
      sumonerLvl: riotAccount.summonerLevel,
      wins,
      losses,
      tier,
      rank,
      LP,
      LPC: newLPC
    }
  })
}

export async function fetchLpcPrediction(accountId: string): Promise<number[] | null> {
  const lpUpdates = await prisma.lpUpdateS142.findMany({
    where: { season: currentSeason(), accountId, ...REAL_GAME_WHERE },
    select: { date: true, LPC: true },
    orderBy: { date: "asc" }
  })

  try {
    const response = await $fetch<{ data?: number[] }>("https://calibrumai.4esport.fr/predict", {
      method: "POST",
      body: { data: lpUpdates }
    })
    return Array.isArray(response?.data) ? response.data : null
  } catch (error) {
    console.error("[AI/LPC]", error)
    return null
  }
}
