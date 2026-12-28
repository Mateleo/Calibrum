import { ilike } from "drizzle-orm"
import { accounts } from "../../../db/schema"

export default defineEventHandler(async (event) => {
  const name = getRouterParam(event, "account", { decode: true })!
  const account = await db.query.accounts.findFirst({ where: ilike(accounts.name, name) })
  if (!account) throw createError({ statusCode: 500, statusMessage: `account ${encodeURI(name)} not found` })

  await fetchAccountData(account.id)
  return { response: `account ${encodeURI(name)} updated` }
})
