export default defineEventHandler((event) => predictLPC(getRouterParam(event, "accountId")!))
