import type { InternalApi } from "nitropack/types"

export type AccountResponse = InternalApi["/api/player/:player"]["default"]["accounts"][number]
export type LpUpdateResponse = AccountResponse["lpUpdates"][number]
export type ChampionPoolResponse = InternalApi["/api/champions/:accountId"]["default"]
export type ChampionStatResponse = ChampionPoolResponse["champions"][number]
