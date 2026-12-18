/** LPC is the continuous scale behind the ranks: 100 per division, 400 per tier, then raw LP from Master. */
export const MASTER_LPC = 2800

export const TIERS = [
  { key: "IRON", label: "Iron", short: "Iron", from: 0 },
  { key: "BRONZE", label: "Bronze", short: "Bro.", from: 400 },
  { key: "SILVER", label: "Silver", short: "Silv.", from: 800 },
  { key: "GOLD", label: "Gold", short: "Gold", from: 1200 },
  { key: "PLATINUM", label: "Platinum", short: "Plat", from: 1600 },
  { key: "EMERALD", label: "Emerald", short: "Em.", from: 2000 },
  { key: "DIAMOND", label: "Diamond", short: "Dia", from: 2400 },
  { key: "MASTER", label: "Master", short: "Master", from: MASTER_LPC }
]

export const ROLES = { top: "Top", jungle: "Jungle", mid: "Mid", adc: "ADC", support: "Support" }

/** Where Grandmaster and Challenger start this season, in LP above Master. */
export type Cutoff = { gm: number; chall: number }
export const apexLines = (cutoff?: Cutoff | null) =>
  cutoff
    ? [
        { tier: "GRANDMASTER", label: "Grandmaster", short: "GM", lp: cutoff.gm },
        { tier: "CHALLENGER", label: "Challenger", short: "Chall", lp: cutoff.chall }
      ]
    : []

export const playerPath = (name: string) => `/player/${encodeURIComponent(name)}`

export const tierLabel = (tier: string) => tier.charAt(0) + tier.slice(1).toLowerCase()
export const tierImage = (tier: string) => `/img/tiers/${tier.toLowerCase()}.webp`
export const isApex = (tier: string) => ["MASTER", "GRANDMASTER", "CHALLENGER"].includes(tier)

export const formatRank = (tier: string, rank: string | null, lp: number | null) =>
  `${tierLabel(tier)}${isApex(tier) ? "" : ` ${rank}`} ${formatNumber(lp ?? 0)}\u00a0LP`

export function splitLpc(lpc: number) {
  if (lpc >= MASTER_LPC) return { tier: "Master", division: "", lp: Math.round(lpc - MASTER_LPC) }
  const tier = TIERS.findLast((t) => t.from <= lpc) ?? TIERS[0]
  const offset = Math.max(0, lpc - tier.from)
  return {
    tier: tier.label,
    division: ["IV", "III", "II", "I"][Math.floor(offset / 100)],
    lp: Math.floor(offset % 100)
  }
}

export function formatLpc(lpc: number) {
  const { tier, division, lp } = splitLpc(lpc)
  return division ? `${tier} ${division} ${lp}\u00a0LP` : `${formatNumber(lp)}\u00a0LP`
}
