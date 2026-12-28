export default defineEventHandler(async (event) => {
  const player = await getRoutePlayer(event, 500)
  const accounts = await getAccountsByPlayer(player.discordId)
  for (const { id } of accounts) await fetchAccountData(id)

  return {
    response: `player ${getRouterParam(event, "player")} accounts updated`,
    accounts: accounts.map(({ name }) => ({ name }))
  }
})
