export default defineEventHandler(async () => {
  const players = await prisma.player.findMany({
    select: { name: true },
    where: {
      Account: {
        some: {
          LpUpdate: { some: { season: currentSeason() } }
        }
      }
    }
  })
  return players.map((player) => `https://calibrum.4esport.fr/player/${encodeURI(player.name)}`)
})
