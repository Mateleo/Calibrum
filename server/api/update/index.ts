export default defineEventHandler(async () => {
  for (const { id } of await db.query.accounts.findMany()) await fetchAccountData(id)
  return { response: "accounts updated" }
})
