import type { InternalApi } from "nitropack/types"

/** Shapes of the API responses, read from the endpoints themselves. */
export type LadderPlayer = InternalApi["/api/leaderboard"]["default"]["players"][number]
export type PlayerAccount = InternalApi["/api/player/:player"]["default"]["accounts"][number]
export type LpUpdate = PlayerAccount["lpUpdates"][number]
