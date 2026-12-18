function downsample(values: number[], maxPoints = 24): number[] {
  if (values.length < 3) return []
  if (values.length <= maxPoints) return values
  const last = values.length - 1
  return Array.from({ length: maxPoints }, (_, i) => values[Math.round((i * last) / (maxPoints - 1))])
}

function computeStreak(diffs: number[]) {
  const latest = diffs.at(-1)
  if (latest === undefined) return { win: false, count: 0 }
  const win = latest > 0
  let count = 0
  for (let i = diffs.length - 1; i >= 0 && diffs[i] > 0 === win; i--) count++
  return { win, count }
}

export default defineCachedEventHandler(
  async () => {
    const now = Date.now()
    const [since24h, since7d, since30d] = [now - DAY_MS, now - 7 * DAY_MS, now - 30 * DAY_MS]

    const [playersRaw, seasonUpdates] = await Promise.all([
      prisma.player.findMany({
        where: { Account: { some: {} } },
        select: { name: true, role: true, Account: { select: ACCOUNT_PUBLIC_SELECT } }
      }),
      prisma.lpUpdateS142.findMany({
        where: { season: currentSeason() },
        orderBy: { date: "asc" },
        select: { accountId: true, date: true, lastUpdateDiff: true, isDodge: true, LPC: true, tier: true }
      })
    ])

    const updatesByAccount = new Map<string, typeof seasonUpdates>()
    let lastGameDate: Date | null = null
    for (const update of seasonUpdates) {
      const list = updatesByAccount.get(update.accountId) ?? []
      list.push(update)
      updatesByAccount.set(update.accountId, list)
      if (isRealGame(update)) lastGameDate = update.date
    }

    const sortedPlayers = playersRaw
      .map((player) => ({ ...player, Account: player.Account.toSorted(compareAccounts) }))
      .toSorted((a, b) => compareAccounts(a.Account[0], b.Account[0]))

    const players = await Promise.all(
      sortedPlayers.map(async (player) => {
        const account = player.Account[0]
        const isLive = await isPlayerLive(player.Account.map((a) => a.id))
        let lp7d = 0
        let games7d = 0
        let games24h = 0
        let isChallenger = false
        const sparkValues: number[] = []
        const realDiffs: number[] = []

        for (const update of updatesByAccount.get(account.id) ?? []) {
          const ts = update.date.getTime()
          if (ts >= since7d) lp7d += update.lastUpdateDiff
          if (update.tier === "CHALLENGER") isChallenger = true
          if (!isRealGame(update)) continue

          realDiffs.push(update.lastUpdateDiff)
          if (ts >= since30d) sparkValues.push(update.LPC)
          if (ts >= since7d) games7d++
          if (ts >= since24h) games24h++
        }

        const badges: { icon: string; count: number; message: string }[] = []
        const streak = computeStreak(realDiffs.slice(-20))
        if (streak.count >= 3) {
          badges.push({
            icon: streak.win ? "🔥" : "😰",
            count: Math.floor(streak.count / 3),
            message: `A ${streak.win ? "gagné" : "perdu"} ${streak.count} games d'affilée`
          })
        }
        if (games24h >= 6) {
          badges.push({ icon: "🚿", count: Math.floor(games24h / 6), message: `A joué ${games24h} games en 24 heures` })
        }
        if (isChallenger) {
          badges.push({ icon: "⚜️", count: 1, message: "Est passé Challenger cette saison" })
        }

        return {
          name: player.name,
          role: player.role,
          isLive,
          account,
          lp7d,
          games7d,
          spark: downsample(sparkValues),
          badges
        }
      })
    )

    return { lastGameAt: lastGameDate?.toISOString() ?? null, players }
  },
  { maxAge: 2 * 60, swr: false }
)
