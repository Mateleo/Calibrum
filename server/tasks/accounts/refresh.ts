export default defineTask({
  meta: { description: "Refresh every tracked account from the Riot API" },
  async run() {
    if (!hasRiotKey()) return { result: 0 }

    const accounts = (await prisma.account.findMany({ select: { id: true, name: true } })).toSorted(
      () => Math.random() - 0.5
    )
    for (const account of accounts) {
      try {
        await fetchAccountData(account.id)
      } catch (error) {
        const statusCode =
          typeof error === "object" && error !== null && "statusCode" in error ? error.statusCode : error
        console.error(`[CRON] [fetchAccountData] ${account.name}`, statusCode)
      }
      await new Promise((resolve) => setTimeout(resolve, 2000))
    }
    return { result: accounts.length }
  }
})
