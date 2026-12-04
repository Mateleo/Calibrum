export default defineEventHandler(async () => {
  const accounts = await getAccounts()

  for (const account of accounts) {
    await fetchAccountData(account.id)
  }

  return { response: "accounts updated" }
})
