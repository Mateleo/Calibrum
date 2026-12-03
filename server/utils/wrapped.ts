/**
 * Calibrum Wrapped: turns one year of LP updates into a per-player recap,
 * ranked against every other tracked player. Pure on purpose (no Nitro or
 * Prisma globals) so it can be checked against a fixture.
 */

export interface WrappedUpdate {
  date: Date
  lastUpdateDiff: number
  isDodge: boolean | null
  LPC: number
  tier: string
  rank: string
  LP: number
  championId: number | null
  championName: string | null
  kill: number | null
  death: number | null
  assist: number | null
}

export interface WrappedPlayerInput {
  name: string
  role: string
  updates: WrappedUpdate[]
}

/** Below this many games a player still gets a recap but doesn't shape the rankings. */
export const WRAPPED_MIN_GAMES = 20
const APEX_TIERS = new Set(["MASTER", "GRANDMASTER", "CHALLENGER"])
const parisHour = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Europe/Paris" })
const parisDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" })

const titleCase = (tier: string) => tier.charAt(0) + tier.slice(1).toLowerCase()
const ratio = (a: number, b: number) => (b ? a / b : 0)
const round = (n: number, digits = 1) => Math.round(n * 10 ** digits) / 10 ** digits
const kdaOf = (k: number, d: number, a: number) => (k + a) / Math.max(d, 1)

function longestStreak(diffs: number[], win: boolean) {
  let best = 0
  let current = 0
  for (const diff of diffs) {
    current = (win ? diff > 0 : diff < 0) ? current + 1 : 0
    best = Math.max(best, current)
  }
  return best
}

function summarize({ name, role, updates }: WrappedPlayerInput) {
  const sorted = updates.toSorted((a, b) => a.date.getTime() - b.date.getTime())
  const games = sorted.filter((u) => !u.isDodge && u.lastUpdateDiff !== 0)
  const diffs = games.map((u) => u.lastUpdateDiff)
  const wins = diffs.filter((d) => d > 0).length
  const withKda = games.filter((u) => u.kill !== null && u.death !== null && u.assist !== null)
  const kills = withKda.reduce((s, u) => s + u.kill!, 0)
  const deaths = withKda.reduce((s, u) => s + u.death!, 0)
  const assists = withKda.reduce((s, u) => s + u.assist!, 0)

  const best = withKda.reduce<WrappedUpdate | undefined>(
    (top, u) => (!top || kdaOf(u.kill!, u.death!, u.assist!) > kdaOf(top.kill!, top.death!, top.assist!) ? u : top),
    undefined
  )
  const peak = sorted.reduce<WrappedUpdate | undefined>((top, u) => (!top || u.LPC > top.LPC ? u : top), undefined)

  const champions = new Map<
    number,
    { id: number; name: string; games: number; wins: number; k: number; d: number; a: number }
  >()
  for (const u of withKda) {
    if (u.championId === null) continue
    const c = champions.get(u.championId) ?? {
      id: u.championId,
      name: u.championName ?? "",
      games: 0,
      wins: 0,
      k: 0,
      d: 0,
      a: 0
    }
    c.games++
    c.wins += u.lastUpdateDiff > 0 ? 1 : 0
    c.k += u.kill!
    c.d += u.death!
    c.a += u.assist!
    champions.set(u.championId, c)
  }
  const topChampions = [...champions.values()]
    .toSorted((a, b) => b.games - a.games || b.wins - a.wins)
    .slice(0, 5)
    .map((c) => ({
      id: c.id,
      name: c.name,
      games: c.games,
      winrate: round(ratio(c.wins, c.games) * 100),
      kda: round(kdaOf(c.k, c.d, c.a), 2)
    }))

  const months = Array.from({ length: 12 }, () => 0)
  const days = new Map<string, { games: number; lp: number }>()
  let nightGames = 0
  const slots = Array.from({ length: 8 }, () => 0) // 3h slots, Paris time
  for (const u of games) {
    const day = parisDay.format(u.date)
    months[Number(day.slice(5, 7)) - 1]++
    const entry = days.get(day) ?? { games: 0, lp: 0 }
    entry.games++
    entry.lp += u.lastUpdateDiff
    days.set(day, entry)
    const hour = Number(parisHour.format(u.date))
    slots[Math.floor(hour / 3)]++
    if (hour < 6) nightGames++
  }
  const busiestDay = [...days].reduce<[string, { games: number; lp: number }] | undefined>(
    (top, d) => (!top || d[1].games > top[1].games ? d : top),
    undefined
  )
  const bestDay = [...days].reduce<[string, { games: number; lp: number }] | undefined>(
    (top, d) => (!top || d[1].lp > top[1].lp ? d : top),
    undefined
  )

  return {
    name,
    role,
    games: games.length,
    wins,
    losses: games.length - wins,
    winrate: round(ratio(wins, games.length) * 100),
    dodges: sorted.filter((u) => u.isDodge).length,
    kills,
    deaths,
    assists,
    kda: round(kdaOf(kills, deaths, assists), 2),
    lpGained: diffs.filter((d) => d > 0).reduce((s, d) => s + d, 0),
    netLp: diffs.reduce((s, d) => s + d, 0),
    peak: peak
      ? {
          lpc: peak.LPC,
          tier: peak.tier,
          label: `${titleCase(peak.tier)} ${APEX_TIERS.has(peak.tier) ? `${peak.LP} LP` : peak.rank}`
        }
      : null,
    bestGame: best
      ? {
          championId: best.championId,
          championName: best.championName,
          kill: best.kill!,
          death: best.death!,
          assist: best.assist!,
          kda: round(kdaOf(best.kill!, best.death!, best.assist!), 1),
          date: best.date.toISOString()
        }
      : null,
    champions: topChampions,
    diversity: champions.size,
    mainShare: round(ratio(topChampions[0]?.games ?? 0, withKda.length) * 100),
    months,
    busiestMonth: months.indexOf(Math.max(...months)),
    busiestDay: busiestDay ? { date: busiestDay[0], ...busiestDay[1] } : null,
    bestDay: bestDay && bestDay[1].lp > 0 ? { date: bestDay[0], ...bestDay[1] } : null,
    winStreak: longestStreak(diffs, true),
    lossStreak: longestStreak(diffs, false),
    nightShare: round(ratio(nightGames, games.length) * 100),
    /** Raw play profile used to find each player's twin; stripped from the response. */
    profile: { champions, slots }
  }
}

type Summary = ReturnType<typeof summarize>

/** Stats players are ranked on, with the sentence shown next to the rank. */
const RANKED_STATS = [
  { key: "games", label: "Games jouées", pick: (s: Summary) => s.games },
  { key: "winrate", label: "Winrate", pick: (s: Summary) => s.winrate, suffix: "%" },
  { key: "kda", label: "KDA", pick: (s: Summary) => s.kda },
  { key: "netLp", label: "LP nets", pick: (s: Summary) => s.netLp },
  { key: "peak", label: "Peak", pick: (s: Summary) => s.peak?.lpc ?? 0, display: (s: Summary) => s.peak?.label ?? "-" },
  { key: "winStreak", label: "Win streak", pick: (s: Summary) => s.winStreak },
  { key: "diversity", label: "Champion pool", pick: (s: Summary) => s.diversity },
  { key: "kills", label: "Kills", pick: (s: Summary) => s.kills }
] as const

/** Rank 1 is the best; `top` is the share of ranked players at or above you. */
function rankIn(value: number, sortedDesc: number[]) {
  const rank = sortedDesc.filter((v) => v > value).length + 1
  return { rank, top: rank === 1 ? 1 : Math.max(2, Math.ceil((rank / sortedDesc.length) * 100)) }
}

const cosine = (a: number[], b: number[]) => {
  let dot = 0
  let na = 0
  let nb = 0
  a.forEach((x, i) => {
    dot += x * (b[i] ?? 0)
    na += x * x
    nb += (b[i] ?? 0) ** 2
  })
  return na && nb ? dot / Math.sqrt(na * nb) : 0
}

const SLOT_LABELS = ["la nuit", "la nuit", "le matin", "le matin", "l'après-midi", "l'après-midi", "le soir", "le soir"]

/**
 * How alike two players' seasons are, from 0 to 1: same champions (50%),
 * same hours (30%) and same winrate (20%).
 */
function likeness(a: Summary, b: Summary) {
  const ids = [...new Set([...a.profile.champions.keys(), ...b.profile.champions.keys()])]
  const games = (s: Summary) => ids.map((id) => s.profile.champions.get(id)?.games ?? 0)
  const champions = cosine(games(a), games(b))
  const hours = cosine(a.profile.slots, b.profile.slots)
  const winrate = Math.max(0, 1 - Math.abs(a.winrate - b.winrate) / 15)
  return 0.5 * champions + 0.3 * hours + 0.2 * winrate
}

function twinOf(s: Summary, ranked: Summary[]) {
  if (s.games < WRAPPED_MIN_GAMES) return null
  const [best] = ranked
    .filter((o) => o.name !== s.name)
    .map((o) => ({ o, score: likeness(s, o) }))
    .toSorted((x, y) => y.score - x.score)
  if (!best) return null
  const { o } = best
  const shared = [...s.profile.champions.values()]
    .filter((c) => o.profile.champions.has(c.id))
    .toSorted(
      (x, y) =>
        Math.min(y.games, o.profile.champions.get(y.id)!.games) -
        Math.min(x.games, o.profile.champions.get(x.id)!.games)
    )
    .slice(0, 3)
    .map((c) => ({ id: c.id, name: c.name }))
  const peakSlot = (x: Summary) => x.profile.slots.indexOf(Math.max(...x.profile.slots))
  return {
    name: o.name,
    match: Math.round(best.score * 100),
    winrate: o.winrate,
    games: o.games,
    shared,
    sameTime: SLOT_LABELS[peakSlot(s)] === SLOT_LABELS[peakSlot(o)] ? SLOT_LABELS[peakSlot(s)] : null
  }
}

function personaOf(s: Summary, top: Record<string, number>) {
  if (s.games < WRAPPED_MIN_GAMES)
    return {
      key: "rookie",
      title: "Le Touriste",
      text: "Quelques games pour pas perdre la main. 2027 sera l'année du tryhard."
    }
  if (s.mainShare >= 45 && s.champions[0])
    return {
      key: "onetrick",
      title: "Le One-Trick",
      text: `${s.mainShare.toLocaleString("fr-FR")}% de tes games sur ${s.champions[0].name}. OTP assumé.`
    }
  if ((top.netLp ?? 100) <= 10)
    return { key: "climber", title: "Le Grimpeur", text: "Tu fais partie de ceux qui ont le plus grind cette année." }
  if ((top.kda ?? 100) <= 10)
    return { key: "assassin", title: "L'Intouchable", text: "Un KDA de smurf. La Faille s'en souvient encore." }
  if ((top.games ?? 100) <= 10)
    return {
      key: "marathon",
      title: "Le Marathonien",
      text: "Plus de temps en queue que la plupart des joueurs. Le grind ne s'arrête jamais."
    }
  if (s.nightShare >= 25)
    return {
      key: "night",
      title: "Le Noctambule",
      text: `${s.nightShare.toLocaleString("fr-FR")}% de tes games après minuit. Le « one more game » a encore frappé.`
    }
  if ((top.diversity ?? 100) <= 15)
    return { key: "chameleon", title: "Le Caméléon", text: "Un champion pool plus large que celui de ton jungler." }
  if (s.lossStreak >= 6)
    return {
      key: "resilient",
      title: "L'Inarrêtable",
      text: `${s.lossStreak} loses d'affilée, et tu as quand même requeue.`
    }
  return { key: "steady", title: "Le Régulier", text: "Une année solide, game après game." }
}

export function computeWrapped(players: WrappedPlayerInput[], year: number) {
  const summaries = players.map(summarize).filter((s) => s.games > 0)
  const ranked = summaries.filter((s) => s.games >= WRAPPED_MIN_GAMES)
  const datasets = Object.fromEntries(
    RANKED_STATS.map((stat) => [stat.key, ranked.map(stat.pick).toSorted((a, b) => b - a)])
  )

  const recaps = summaries.map((s) => {
    const highlights = RANKED_STATS.map((stat) => {
      const value = stat.pick(s)
      return {
        key: stat.key,
        label: stat.label,
        value:
          "display" in stat
            ? stat.display(s)
            : `${value.toLocaleString("fr-FR")}${"suffix" in stat ? stat.suffix : ""}`,
        ...(s.games >= WRAPPED_MIN_GAMES ? rankIn(value, datasets[stat.key]) : { rank: null, top: null })
      }
    })
    const tops = Object.fromEntries(highlights.map((h) => [h.key, h.top ?? 100]))
    return { s, highlights, persona: personaOf(s, tops) }
  })
  const personas = new Map(recaps.map((r) => [r.s.name, r.persona.title]))

  return new Map(
    recaps.map(({ s: { profile: _, ...stats }, highlights, persona }, i) => {
      const twin = twinOf(recaps[i].s, ranked)
      return [
        stats.name,
        {
          year,
          players: ranked.length,
          ...stats,
          persona,
          twin: twin && { ...twin, persona: personas.get(twin.name)! },
          highlights
        }
      ] as const
    })
  )
}

export type PlayerWrapped = NonNullable<ReturnType<ReturnType<typeof computeWrapped>["get"]>>
