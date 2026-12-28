const CHALL_PLAYERS = 300
const GM_PLAYERS = 700

export default defineCachedEventHandler(
  async () => {
    const { entries: challengers } = await fetchApexPlayers("challenger")
    const { entries: grandmasters } = await fetchApexPlayers("grandmaster")
    const { entries: masters } = await fetchApexPlayers("master")

    const LPs = [...challengers, ...grandmasters, ...masters]
      .map((player) => player.leaguePoints)
      .toSorted((a, b) => b - a)
    const lastOfTop = (size: number) => LPs.slice(0, size).at(-1)!

    return {
      chall: Math.max(lastOfTop(CHALL_PLAYERS) + 1, 500),
      gm: Math.max(lastOfTop(Math.min(challengers.length, CHALL_PLAYERS) + GM_PLAYERS) + 1, 200)
    }
  },
  { maxAge: 60 * 30 }
)
