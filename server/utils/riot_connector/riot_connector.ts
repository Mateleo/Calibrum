import { Rank, Tier } from "@prisma/client"
import { type Match } from "../interfaces/match"
import type { GameInfos } from "./riot_types"

interface AccountByPuuid {
  id: string
  accountId: string
  puuid: string
  profileIconId: number
  revisionDate: number
  summonerLevel: number
  name: string
}

interface AccountDto {
  puuid: string
  gameName: string
  tagLine: string
}

interface RankedInfoResponse {
  leagueId: string
  queueType: "RANKED_SOLO_5x5" | "RANKED_FLEX_SR"
  tier: Tier
  rank: Rank
  summonerId: string
  leaguePoints: number
  wins: number
  losses: number
  veteran: boolean
  inactive: boolean
  freshBlood: boolean
  hotStreak: boolean
}

interface BannedChampion {
  championId: number
  teamId: number
  pickTurn: number
}

interface Participant {
  teamId: number
  spell1Id: number
  spell2Id: number
  championId: number
  profileIconId: number
  summonerName: string
  bot: boolean
  summonerId: string
  gameCustomizationObjects: unknown[]
  perks: Perks
}

interface Perks {
  perkIds: number[]
  perkStyle: number
  perkSubStyle: number
}

export interface LiveGameInfoResponse {
  gameId: number
  mapId: number
  gameMode: string
  gameType: string
  gameQueueConfigId: number
  participants: Participant[]
  observers: {
    encryptionKey: string
  }
  platformId: string
  bannedChampions: BannedChampion[]
  gameStartTime: number
  gameLength: number
}

const EUW = "https://euw1.api.riotgames.com"
const EUROPE = "https://europe.api.riotgames.com"

const riot = <T>(url: string) => $fetch<T>(url, { query: { api_key: useRuntimeConfig().RIOT_API_KEY } })

interface ApexLeague {
  tier: string
  leagueId: string
  queue: string
  name: string
  entries: Array<{
    summonerId: string
    leaguePoints: number
    rank: string
    wins: number
    losses: number
    veteran: boolean
    inactive: boolean
    freshBlood: boolean
    hotStreak: boolean
  }>
}

export const fetchAccountPuuidByName = (gameName: string, tagLine: string) =>
  riot<AccountDto>(`${EUROPE}/riot/account/v1/accounts/by-riot-id/${gameName}/${tagLine}`)

export async function fetchAccountByPuuid(puuid: string) {
  const [summoner, account] = await Promise.all([
    riot<Omit<AccountByPuuid, "name">>(`${EUW}/lol/summoner/v4/summoners/by-puuid/${puuid}`),
    riot<AccountDto>(`${EUROPE}/riot/account/v1/accounts/by-puuid/${puuid}`)
  ])
  return { ...summoner, name: `${account.gameName}#${account.tagLine}` } as AccountByPuuid
}

export const fetchRankedInfo = (puuid: string) =>
  riot<RankedInfoResponse[]>(`${EUW}/lol/league/v4/entries/by-puuid/${puuid}`)

export const fetchLiveGameInfo = (id: string) =>
  riot<LiveGameInfoResponse>(`${EUW}/lol/spectator/v4/active-games/by-summoner/${id}`)

export const fetchMatchesHistory = (puuid: string) =>
  riot<string[]>(`${EUROPE}/lol/match/v5/matches/by-puuid/${puuid}/ids?start=0&count=100&type=ranked`)

export const fetchMatchbyId = (matchId: string) => riot<Match>(`${EUROPE}/lol/match/v5/matches/${matchId}`)

export const fetchApexPLayers = (tier: "challenger" | "grandmaster" | "master") =>
  riot<ApexLeague>(`${EUW}/lol/league/v4/${tier}leagues/by-queue/RANKED_SOLO_5x5`)

export const fetchLast10Matches = (puuid: string) =>
  riot<string[]>(`${EUROPE}/lol/match/v5/matches/by-puuid/${puuid}/ids`)

export const getMatchInfo = (matchId: string) => riot<GameInfos>(`${EUROPE}/lol/match/v5/matches/${matchId}`)
