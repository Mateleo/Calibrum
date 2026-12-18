import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient, Season, type Prisma, type Tier } from "~~/generated/prisma/client"

export const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) })

export const DAY_MS = 24 * 60 * 60 * 1000

export function currentSeason(): Season {
  const configured = useRuntimeConfig().CURRENT_SEASON
  return Object.values(Season).find((season) => season === configured) ?? Season.S16
}

export const REAL_GAME_WHERE = {
  lastUpdateDiff: { not: 0 },
  OR: [{ isDodge: false }, { isDodge: null }]
} satisfies Prisma.LpUpdateS142WhereInput

export const ACCOUNT_PUBLIC_SELECT = {
  id: true,
  name: true,
  profileIcon: true,
  tier: true,
  rank: true,
  LP: true,
  LPC: true,
  wins: true,
  losses: true
} satisfies Prisma.AccountSelect

export const isRealGame = (update: { lastUpdateDiff: number; isDodge: boolean | null }) =>
  update.lastUpdateDiff !== 0 && !update.isDodge

export function safeDecode(value: string) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function compareAccounts(
  a: { tier: Tier | null; LPC: number | null },
  b: { tier: Tier | null; LPC: number | null }
) {
  const rankedDiff = Number(b.tier !== null) - Number(a.tier !== null)
  return rankedDiff !== 0 ? rankedDiff : (b.LPC ?? 0) - (a.LPC ?? 0)
}
