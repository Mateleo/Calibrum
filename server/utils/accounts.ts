import { and, asc, desc, eq, ne } from "drizzle-orm"
import { accounts, lpUpdates } from "../db/schema"

export const getAccountsByPlayer = (discordId: string) =>
  db.query.accounts.findMany({ where: eq(accounts.playerDiscordId, discordId), orderBy: desc(accounts.LPC) })

async function updateAccount(id: string, data: Partial<typeof accounts.$inferInsert>) {
  const [account] = await db.update(accounts).set(data).where(eq(accounts.id, id)).returning()
  return account
}

export async function registerAccount(gameName: string, tagLine: string, playerDiscordId: string) {
  const { puuid } = await fetchAccountPuuidByName(gameName, tagLine)
  const [account] = await db
    .insert(accounts)
    .values({ id: puuid, puuid, playerDiscordId, ...(await fetchAccountByPuuid(puuid)) })
    .returning()
  return account
}

/** Reads an account's current rank from Riot, and records the last game when its LP moved. */
export async function fetchAccountData(accountId: string) {
  const account = await db.query.accounts.findFirst({ where: eq(accounts.id, accountId) })
  if (!account) return
  const ranked = (await fetchRankedInfo(account.puuid)).find((league) => league.queueType === "RANKED_SOLO_5x5")
  if (!ranked) return updateAccount(accountId, { wins: 0, losses: 0, tier: null, rank: null, LP: 0, LPC: 0 })

  const { tier, rank, leaguePoints: LP, wins, losses } = ranked
  const LPC = toLPC(tier, rank, LP)

  if (LPC !== 0 && LPC !== account.LPC) {
    const diff = account.LPC ? LPC - account.LPC : 0
    const [lastMatchId] = await fetchLastMatches(account.puuid)
    const { metadata, info } = await fetchMatch(lastMatchId)

    const latestUpdate = await db.query.lpUpdates.findFirst({
      where: eq(lpUpdates.accountId, accountId),
      orderBy: desc(lpUpdates.date)
    })
    if (latestUpdate?.matchId === metadata.matchId) return

    const game = info.participants.find((participant) => participant.puuid === account.puuid)
    await db.insert(lpUpdates).values({
      accountId,
      date: new Date(),
      tier,
      rank,
      LP,
      LPC,
      lastUpdateDiff: Math.abs(diff) < 100 ? diff : 0, // prevent new seasons reset
      isDodge: [-5, -15].includes(diff) && LPC % 100 !== 0,
      matchId: metadata.matchId,
      championName: game?.championName,
      championId: game?.championId,
      kill: game?.kills,
      death: game?.deaths,
      assist: game?.assists
    })
  }

  return updateAccount(accountId, {
    ...(await fetchAccountByPuuid(account.puuid)),
    tier,
    rank,
    LP,
    LPC,
    wins,
    losses
  })
}

/** Expected LPC for each of the next days, from the account's games this season. */
export async function predictLPC(accountId: string) {
  const data = await db
    .select({ date: lpUpdates.date, LPC: lpUpdates.LPC })
    .from(lpUpdates)
    .where(
      and(
        eq(lpUpdates.season, currentSeason()),
        eq(lpUpdates.accountId, accountId),
        eq(lpUpdates.isDodge, false),
        ne(lpUpdates.lastUpdateDiff, 0)
      )
    )
    .orderBy(asc(lpUpdates.date))

  const response = await $fetch<{ data?: number[] }>("https://calibrumai.4esport.fr/predict", {
    method: "POST",
    body: { data }
  }).catch((error) => {
    console.error("[AI/LPC]", error?.data ?? error)
  })
  return response?.data ?? []
}
