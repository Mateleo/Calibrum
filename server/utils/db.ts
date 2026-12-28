import { and, ne, sql } from "drizzle-orm"
import { drizzle } from "drizzle-orm/node-postgres"
import * as schema from "../db/schema"

export const db = drizzle(process.env.DATABASE_URL ?? "", { schema })
// an idle connection dropped by the database must not take the server down
db.$client.on("error", (error) => console.error("[db]", error.message))

export const currentSeason = () => useRuntimeConfig().CURRENT_SEASON as schema.Season

export const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000)

/** LP really moved (no season reset) and it was not a dodge. */
export const isRealGame = and(ne(schema.lpUpdates.lastUpdateDiff, 0), sql`${schema.lpUpdates.isDodge} is not true`)
