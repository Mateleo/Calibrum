import { relations } from "drizzle-orm"
import {
  boolean,
  foreignKey,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  type AnyPgColumn
} from "drizzle-orm/pg-core"
import { TIERS } from "../../shared/utils/rank"

export const season = pgEnum("Season", ["S142", "S143", "S15", "S16"])
export const tier = pgEnum("Tier", [...TIERS, "MASTER", "GRANDMASTER", "CHALLENGER"])
export const rank = pgEnum("Rank", ["I", "II", "III", "IV"])
export const role = pgEnum("Role", ["top", "jungle", "mid", "adc", "support"])

export type Season = (typeof season.enumValues)[number]
export type Tier = (typeof tier.enumValues)[number]
export type Rank = (typeof rank.enumValues)[number]

export const players = pgTable("Player", {
  discordId: text().primaryKey(),
  name: text().notNull(),
  role: role().notNull()
})

export const accounts = pgTable(
  "Account",
  {
    id: text().primaryKey(),
    puuid: text().notNull(),
    name: text().notNull(),
    sumonerLvl: integer().notNull(),
    profileIcon: text().notNull(),
    tier: tier(),
    rank: rank(),
    LP: integer().default(0),
    wins: integer().default(0),
    losses: integer().default(0),
    LPC: integer().default(0),
    playerDiscordId: text().notNull()
  },
  (table) => [
    uniqueIndex("Account_puuid_key").on(table.puuid),
    foreignKey({
      name: "Account_playerDiscordId_fkey",
      columns: [table.playerDiscordId],
      foreignColumns: [players.discordId]
    })
      .onDelete("cascade")
      .onUpdate("cascade")
  ]
)

const lpUpdateColumns = () => ({
  id: uuid().defaultRandom().primaryKey(),
  date: timestamp({ precision: 3 }).notNull(),
  LPC: integer().notNull(),
  tier: tier().default("SILVER").notNull(),
  rank: rank().notNull(),
  LP: integer().notNull(),
  lastUpdateDiff: integer().notNull(),
  isDodge: boolean(),
  accountId: text().notNull()
})

const accountKey = (table: string) => (columns: { accountId: AnyPgColumn }) => [
  foreignKey({ name: `${table}_accountId_fkey`, columns: [columns.accountId], foreignColumns: [accounts.id] })
    .onDelete("cascade")
    .onUpdate("cascade")
]

/** Archived seasons: S14 split 1 still feeds the heatmap, the older table is only kept for its data. */
export const lpUpdatesOld = pgTable("LpUpdate", lpUpdateColumns(), accountKey("LpUpdate"))
export const lpUpdatesS14 = pgTable("LpUpdateS14", lpUpdateColumns(), accountKey("LpUpdateS14"))

export const lpUpdates = pgTable(
  "LpUpdateS142",
  {
    ...lpUpdateColumns(),
    season: season().default("S16").notNull(),
    championId: integer(),
    championName: text(),
    matchId: text(),
    kill: integer(),
    death: integer(),
    assist: integer()
  },
  accountKey("LpUpdateS142")
)

export const playersRelations = relations(players, ({ many }) => ({ Account: many(accounts) }))

export const accountsRelations = relations(accounts, ({ one, many }) => ({
  player: one(players, { fields: [accounts.playerDiscordId], references: [players.discordId] }),
  lpUpdates: many(lpUpdates)
}))

export const lpUpdatesRelations = relations(lpUpdates, ({ one }) => ({
  account: one(accounts, { fields: [lpUpdates.accountId], references: [accounts.id] })
}))
