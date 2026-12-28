import dayjs from "dayjs"
import { eq } from "drizzle-orm"
import { lpUpdates, lpUpdatesS14 } from "../../../db/schema"

export default defineEventHandler(async (event) => {
  const accountId = getRouterParam(event, "account")!
  const updates = await db
    .select({ date: lpUpdates.date })
    .from(lpUpdates)
    .where(eq(lpUpdates.accountId, accountId))
    .unionAll(db.select({ date: lpUpdatesS14.date }).from(lpUpdatesS14).where(eq(lpUpdatesS14.accountId, accountId)))
  if (updates.length === 0) return []

  const gamesByDate = new Map<string, number>()
  for (const update of updates) {
    const date = dayjs(update.date).format("YYYY-MM-DD")
    gamesByDate.set(date, (gamesByDate.get(date) ?? 0) + 1)
  }

  const startDate = dayjs().subtract(363, "day").startOf("day").locale("en")
  return Array.from({ length: 364 }, (_, offset) => {
    const date = startDate.add(offset, "day")
    const iso = date.format("YYYY-MM-DD")
    return { x: iso, y: date.format("dddd"), d: iso, v: gamesByDate.get(iso) ?? 0 }
  })
})
