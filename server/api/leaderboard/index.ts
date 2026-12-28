export default cachedEventHandler(
  async () => {
    // random order, so that the Riot rate limit does not always hide the same live players
    const players = (await getPlayers()).toSorted(() => Math.random() - 0.5)
    const withLive = await Promise.all(
      players.map(async (player) => ({ ...player, isLive: Boolean(await getPlayerLiveGame(player.discordId)) }))
    )
    return withLive.toSorted((a, b) => (b.Account[0].LPC ?? 0) - (a.Account[0].LPC ?? 0))
  },
  { maxAge: 2 * 60, swr: false }
)
