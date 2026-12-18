export default defineEventHandler(async () => {
  const accounts = await prisma.account.findMany({ select: { id: true } })
  for (const account of accounts) {
    await fetchAccountData(account.id)
  }
  return { response: "accounts updated" }
})
