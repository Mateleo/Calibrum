const CHALL_PLAYERS = 300
const GM_PLAYERS = 700
const fetchApex = (tier: "challenger" | "grandmaster" | "master") =>
  riot<{ entries: { leaguePoints: number }[] }>(`${RIOT_EUW}/lol/league/v4/${tier}leagues/by-queue/RANKED_SOLO_5x5`)

function parseCutoffFallback(raw: unknown) {
  if (typeof raw !== "string") return null
  const parts = raw.split(",").map((part) => part.trim())
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null
  const [chall, gm] = parts.map(Number)
  return Number.isFinite(chall) && Number.isFinite(gm) ? { chall, gm } : null
}

const loadCutoff = defineCachedFunction(
  async () => {
    try {
      const [challengers, grandmasters, masters] = await Promise.all(
        (["challenger", "grandmaster", "master"] as const).map(fetchApex)
      )
      const sorted = [...challengers.entries, ...grandmasters.entries, ...masters.entries].toSorted(
        (a, b) => b.leaguePoints - a.leaguePoints
      )
      const challCutoff = (sorted.slice(0, CHALL_PLAYERS).at(-1)?.leaguePoints ?? 0) + 1
      const gmCount = Math.min(challengers.entries.length, CHALL_PLAYERS) + GM_PLAYERS
      const gmCutoff = (sorted.slice(0, gmCount).at(-1)?.leaguePoints ?? 0) + 1
      return { chall: Math.max(500, challCutoff), gm: Math.max(200, gmCutoff) }
    } catch (error) {
      console.error("[cutoff]", error)
      return null
    }
  },
  {
    name: "cutoff",
    maxAge: 60 * 30,
    swr: false,
    validate: (entry) => entry.value !== null && entry.value !== undefined
  }
)

export default defineEventHandler(() => {
  if (!hasRiotKey()) {
    const config: Record<string, unknown> = useRuntimeConfig()
    return parseCutoffFallback(config.CUTOFF_FALLBACK)
  }
  return loadCutoff()
})
