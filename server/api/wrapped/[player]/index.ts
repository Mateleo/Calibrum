import type { Season } from "~~/generated/prisma/client"

/** Each wrapped covers the ranked season(s) of that year, not the calendar year. */
const WRAPPED_SEASONS: Record<number, Season[]> = { 2024: ["S142", "S143"], 2025: ["S15"], 2026: ["S16"] }

const loadWrapped = defineCachedFunction(
  async (year: number) => {
    const players = await prisma.player.findMany({
      select: {
        name: true,
        role: true,
        Account: {
          select: {
            LpUpdate: {
              where: { season: { in: WRAPPED_SEASONS[year] } },
              select: {
                date: true,
                lastUpdateDiff: true,
                isDodge: true,
                LPC: true,
                tier: true,
                rank: true,
                LP: true,
                championId: true,
                championName: true,
                kill: true,
                death: true,
                assist: true
              }
            }
          }
        }
      }
    })
    const wrapped = computeWrapped(
      players.map((p) => ({ name: p.name, role: p.role, updates: p.Account.flatMap((a) => a.LpUpdate) })),
      year
    )
    return Object.fromEntries([...wrapped].map(([name, recap]) => [name.toLowerCase(), recap]))
  },
  { name: "wrapped-v3", maxAge: 60 * 60 * 6, swr: true, getKey: (year: number) => String(year) }
)

export default defineEventHandler(async (event) => {
  const player = decodeURIComponent(getRouterParam(event, "player") ?? "")
  const year = Number(getQuery(event).year ?? WRAPPED_YEAR)
  if (!Number.isInteger(year) || year > WRAPPED_YEAR || !WRAPPED_SEASONS[year]) {
    throw createError({ statusCode: 400, statusMessage: "Invalid year" })
  }

  const all = await loadWrapped(year)
  const wrapped = Object.hasOwn(all, player.toLowerCase()) ? all[player.toLowerCase()] : undefined
  if (!wrapped) throw createError({ statusCode: 404, statusMessage: `No ${year} wrapped for ${player}` })
  return wrapped
})
