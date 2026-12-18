/** Shapes of the API responses, read from the endpoints themselves. */
export type Leaderboard = NonNullable<Awaited<ReturnType<typeof getLeaderboard>>>
export type LadderPlayer = Leaderboard["players"][number]
export type PlayerProfile = NonNullable<Awaited<ReturnType<typeof getPlayer>>>
export type PlayerAccount = PlayerProfile["accounts"][number]
export type LpUpdate = PlayerAccount["lpUpdates"][number]

const getLeaderboard = () => $fetch("/api/leaderboard")
const getPlayer = () => $fetch("/api/player/:player")
