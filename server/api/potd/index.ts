export default defineEventHandler(async () => {
  const updates = await prisma.lpUpdateS142.findMany({
    where: { season: currentSeason(), date: { gte: new Date(Date.now() - DAY_MS) } },
    select: {
      accountId: true,
      lastUpdateDiff: true,
      isDodge: true,
      account: { select: { profileIcon: true, player: { select: { name: true } } } }
    }
  })

  const byAccount = new Map<
    string,
    { player: string; profileIcon: string; gain: number; wins: number; losses: number }
  >()
  for (const update of updates) {
    const entry = byAccount.get(update.accountId) ?? {
      player: update.account.player.name,
      profileIcon: update.account.profileIcon,
      gain: 0,
      wins: 0,
      losses: 0
    }
    entry.gain += update.lastUpdateDiff
    if (isRealGame(update)) {
      if (update.lastUpdateDiff > 0) entry.wins++
      else entry.losses++
    }
    byAccount.set(update.accountId, entry)
  }

  const entries = [...byAccount.values()].toSorted((a, b) => b.gain - a.gain)
  const top = entries[0]
  const bottom = entries.at(-1)
  return {
    best: top && top.gain > 0 ? top : null,
    worst: bottom && bottom.gain < 0 ? bottom : null
  }
})
