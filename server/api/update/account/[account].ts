export default defineEventHandler(async (event) => {
  const param = getRouterParam(event, "account")
  if (!param) throw createError({ statusCode: 500, statusMessage: "params not found" })

  const account = await prisma.account.findFirst({
    where: { name: { equals: safeDecode(param), mode: "insensitive" } },
    select: { id: true }
  })
  if (!account) throw createError({ statusCode: 500, statusMessage: `account ${param} not found` })

  await fetchAccountData(account.id)
  return { response: `account ${param} updated` }
})
