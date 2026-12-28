import type { Rank, Tier } from "../db/schema"

const EUW = "https://euw1.api.riotgames.com"
const EUROPE = "https://europe.api.riotgames.com"

const riot = <T>(url: string) => $fetch<T>(url, { query: { api_key: useRuntimeConfig().RIOT_API_KEY } })

// Only the fields Calibrum reads are typed.

interface RiotAccount {
  puuid: string
  gameName: string
  tagLine: string
}

interface RankedInfo {
  queueType: "RANKED_SOLO_5x5" | "RANKED_FLEX_SR"
  tier: Tier
  rank: Rank
  leaguePoints: number
  wins: number
  losses: number
}

interface Match {
  metadata: { matchId: string }
  info: {
    participants: Array<{
      puuid: string
      championId: number
      championName: string
      kills: number
      deaths: number
      assists: number
    }>
  }
}

export const fetchAccountPuuidByName = (gameName: string, tagLine: string) =>
  riot<RiotAccount>(`${EUROPE}/riot/account/v1/accounts/by-riot-id/${gameName}/${tagLine}`)

export async function fetchAccountByPuuid(puuid: string) {
  const [summoner, account] = await Promise.all([
    riot<{ profileIconId: number; summonerLevel: number }>(`${EUW}/lol/summoner/v4/summoners/by-puuid/${puuid}`),
    riot<RiotAccount>(`${EUROPE}/riot/account/v1/accounts/by-puuid/${puuid}`)
  ])
  return {
    name: `${account.gameName}#${account.tagLine}`,
    profileIcon: getProfileIconUrl(summoner.profileIconId),
    sumonerLvl: summoner.summonerLevel
  }
}

function getProfileIconUrl(profileIconId: number) {
  return profileIconId === 4089
    ? "https://calibrum.4esport.fr/img/00018-76184365.png"
    : `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/profile-icons/${profileIconId}.jpg`
}

export const fetchRankedInfo = (puuid: string) => riot<RankedInfo[]>(`${EUW}/lol/league/v4/entries/by-puuid/${puuid}`)

export const fetchLiveGameInfo = (id: string) =>
  riot<{ gameId: number }>(`${EUW}/lol/spectator/v4/active-games/by-summoner/${id}`)

export const fetchApexPlayers = (tier: "challenger" | "grandmaster" | "master") =>
  riot<{ entries: Array<{ leaguePoints: number }> }>(`${EUW}/lol/league/v4/${tier}leagues/by-queue/RANKED_SOLO_5x5`)

export const fetchLastMatches = (puuid: string) =>
  riot<string[]>(`${EUROPE}/lol/match/v5/matches/by-puuid/${puuid}/ids`)

export const fetchMatch = (matchId: string) => riot<Match>(`${EUROPE}/lol/match/v5/matches/${matchId}`)
