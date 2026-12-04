import { getPlayersAlpha } from "~/server/utils/players/players"

export default defineEventHandler(async () => {
  return await getPlayersAlpha()
})
