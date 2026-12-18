export const RIOT_EUW = "https://euw1.api.riotgames.com"
export const RIOT_EUROPE = "https://europe.api.riotgames.com"

const getRiotKey = () => (useRuntimeConfig().RIOT_API_KEY ?? "").trim()
export const hasRiotKey = () => getRiotKey().length > 0

export function riot<T>(url: string) {
  const apiKey = getRiotKey()
  if (!apiKey) throw createError({ statusCode: 503, statusMessage: "Riot API key not configured" })
  return $fetch<T>(url, { query: { api_key: apiKey } })
}

export async function fetchAccountByPuuid(puuid: string) {
  const [summoner, account] = await Promise.all([
    riot<{ puuid: string; profileIconId: number; summonerLevel: number }>(
      `${RIOT_EUW}/lol/summoner/v4/summoners/by-puuid/${puuid}`
    ),
    riot<{ gameName: string; tagLine: string }>(`${RIOT_EUROPE}/riot/account/v1/accounts/by-puuid/${puuid}`)
  ])
  return { ...summoner, name: `${account.gameName}#${account.tagLine}` }
}

export async function isPlayerLive(accountIds: string[]) {
  if (!hasRiotKey()) return false
  for (const id of accountIds) {
    try {
      if (await riot<unknown>(`${RIOT_EUW}/lol/spectator/v4/active-games/by-summoner/${id}`)) return true
    } catch {
      // 404 when not in game or transient Riot failure
    }
  }
  return false
}
