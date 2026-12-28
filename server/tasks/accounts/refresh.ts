export default defineTask({
  meta: { description: "Refresh every tracked account from the Riot API" },
  async run() {
    const accounts = (await db.query.accounts.findMany()).toSorted(() => Math.random() - 0.5)
    for (const account of accounts) {
      try {
        await fetchAccountData(account.id)
      } catch (error) {
        console.log(`[CRON] [fetchAccountData] ${account.name}`, (error as { statusCode?: number }).statusCode)
      }
      await new Promise((resolve) => setTimeout(resolve, 2000))
    }
    return { result: accounts.length }
  }
})
