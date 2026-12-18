export default defineEventHandler(async (event) => {
  const param = getRouterParam(event, "player")
  if (!param) throw createError({ statusCode: 500, statusMessage: "params not found" })

  const player = await prisma.player.findFirst({
    where: { name: { equals: decodeURI(param), mode: "insensitive" } },
    select: { Account: { orderBy: { LPC: "desc" }, select: { id: true, name: true } } }
  })
  if (!player) throw createError({ statusCode: 500, statusMessage: `player ${param} not found` })

  for (const account of player.Account) {
    await fetchAccountData(account.id)
  }

  return {
    response: `player ${param} accounts updated`,
    accounts: player.Account.map((account) => ({ name: account.name }))
  }
})
