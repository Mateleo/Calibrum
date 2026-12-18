export default defineEventHandler(async () => {
  const games = await prisma.lpUpdateS142.findMany({
    where: {
      season: currentSeason(),
      ...REAL_GAME_WHERE
    },
    orderBy: { date: "desc" },
    take: 10,
    select: {
      championId: true,
      championName: true,
      kill: true,
      death: true,
      assist: true,
      lastUpdateDiff: true,
      date: true,
      account: {
        select: {
          player: { select: { name: true } }
        }
      }
    }
  })

  return games.map(({ account, ...game }) => ({
    player: account.player.name,
    ...game
  }))
})
