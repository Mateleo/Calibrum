export default defineEventHandler(async () => {
  const players = await prisma.player.findMany({
    where: { Account: { some: {} } },
    orderBy: { name: "asc" },
    select: {
      name: true,
      Account: {
        select: {
          name: true,
          profileIcon: true,
          tier: true,
          LPC: true
        }
      }
    }
  })

  return players.map((player) => {
    const accounts = player.Account.toSorted(compareAccounts)
    return {
      name: player.name,
      profileIcon: accounts[0].profileIcon,
      accounts: accounts.map((a) => a.name)
    }
  })
})
