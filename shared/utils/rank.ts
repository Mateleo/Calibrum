/** Below Master, "LPC" counts 400 points per tier and 100 per division. Master and above share 2800+. */
export const TIERS = ["IRON", "BRONZE", "SILVER", "GOLD", "PLATINUM", "EMERALD", "DIAMOND"] as const
export const RANKS = ["IV", "III", "II", "I"] as const
const MASTER_LPC = TIERS.length * 400

export function toLPC(tier: string, rank: (typeof RANKS)[number], LP: number) {
  const index = TIERS.findIndex((name) => name === tier)
  return index === -1 ? MASTER_LPC + LP : index * 400 + RANKS.indexOf(rank) * 100 + LP
}

export function fromLPC(LPC: number) {
  if (LPC >= MASTER_LPC) return { tier: "MASTER", rank: "I", LP: LPC - MASTER_LPC } as const
  const steps = Math.max(Math.floor(LPC / 100), 0)
  return { tier: TIERS[Math.floor(steps / 4)], rank: RANKS[steps % 4], LP: LPC - steps * 100 }
}
