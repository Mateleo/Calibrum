export default defineEventHandler(async (event) => {
  const accountId = getRouterParam(event, "accountId")
  if (!accountId) throw createError({ statusCode: 400, statusMessage: "accountId missing" })
  return (await fetchLpcPrediction(accountId)) ?? []
})
