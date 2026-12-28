export default defineEventHandler(async (event) => getPlayerLiveGame((await getRoutePlayer(event)).discordId))
