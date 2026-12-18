const parisDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" })

export default defineEventHandler(async (event) => {
  const accountId = getRouterParam(event, "account")
  if (!accountId) return {}

  const updates = await prisma.lpUpdateS142.findMany({
    where: {
      accountId,
      date: { gte: new Date(Date.now() - 365 * DAY_MS) },
      ...REAL_GAME_WHERE
    },
    select: { date: true }
  })

  const counts: Record<string, number> = {}
  for (const { date } of updates) {
    const day = parisDay.format(date)
    counts[day] = (counts[day] ?? 0) + 1
  }
  return counts
})
