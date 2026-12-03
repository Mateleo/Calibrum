import type { Season } from "@prisma/client"

export default defineEventHandler(async () => {
  const players = await prisma.player.findMany({
    select: {
      name: true
    },
    where: {
      Account: {
        some: {
          LpUpdate: {
            some: {
              season: useRuntimeConfig().CURRENT_SEASON as Season
            }
          }
        }
      }
    }
  })
  if (!players) {
    return []
  }
  return players.map((player) => `https://calibrum.4esport.fr/player/${encodeURI(player.name)}`)
})
