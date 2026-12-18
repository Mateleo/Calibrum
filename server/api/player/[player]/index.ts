export default defineEventHandler(async (event) => {
  const rawPlayer = getRouterParam(event, "player")
  if (!rawPlayer) throw createError({ statusCode: 400, statusMessage: "player is required" })

  const playerName = safeDecode(rawPlayer)
  const player = await prisma.player.findFirst({
    where: { name: { equals: playerName, mode: "insensitive" } },
    select: {
      discordId: true,
      name: true,
      role: true,
      Account: {
        select: {
          ...ACCOUNT_PUBLIC_SELECT,
          sumonerLvl: true,
          LpUpdate: {
            where: { season: currentSeason() },
            orderBy: { date: "asc" },
            select: {
              date: true,
              LPC: true,
              LP: true,
              tier: true,
              rank: true,
              lastUpdateDiff: true,
              isDodge: true,
              championId: true,
              championName: true,
              kill: true,
              death: true,
              assist: true
            }
          }
        }
      }
    }
  })
  if (!player) throw createError({ statusCode: 404, statusMessage: `player ${playerName} not found` })

  const accounts = player.Account.toSorted(compareAccounts).map(({ LpUpdate, ...account }) => ({
    ...account,
    lpUpdates: LpUpdate
  }))
  const best = accounts[0]

  const [isLive, place] = await Promise.all([
    isPlayerLive(accounts.map((a) => a.id)),
    best?.tier != null
      ? prisma.player
          .count({
            where: {
              discordId: { not: player.discordId },
              Account: { some: { tier: { not: null }, LPC: { gt: best.LPC ?? 0 } } }
            }
          })
          .then((higher) => higher + 1)
      : Promise.resolve(null)
  ])

  return { name: player.name, role: player.role, isLive, place, accounts }
})
